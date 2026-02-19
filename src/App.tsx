import { useMemo, useRef, useState, type ChangeEvent } from 'react'
import Papa, { type ParseResult } from 'papaparse'
import './App.css'
import { ExportButton } from './components/ExportButton'
import { MappingPanel } from './components/MappingPanel'
import { ScatterView } from './components/ScatterView'
import { UploadPanel } from './components/UploadPanel'
import { calculateRegression } from './core/regression'
import type { AxisScaleMode } from './core/scales'
import { useI18n } from './i18n'
import {
  defaultFigureStyleId,
  figureStylePresets,
  type FigureStyleId,
} from './presets/nature'
import {
  calculatePearsonCorrelation,
  extractScatterPoints,
  inferNumericColumns,
} from './core/stats'
import { buildScatterSvg } from './render/scatterSvg'
import type { CsvRow, RegressionModel } from './types'

const DEMO_CSV = `Sample,Concentration,Response
S01,0.10,1.12
S02,0.20,1.35
S03,0.40,1.81
S04,0.60,2.13
S05,0.80,2.39
S06,1.00,2.74
S07,1.20,2.95
S08,1.40,3.31
S09,1.60,3.48
S10,1.80,3.82
S11,2.00,4.06
S12,2.20,4.28
`

function removeParsedExtras(row: CsvRow): CsvRow {
  return Object.fromEntries(Object.entries(row).filter(([key]) => key !== '__parsed_extra'))
}

function isNonEmptyCell(value: unknown): boolean {
  if (value === null || value === undefined) {
    return false
  }

  if (typeof value === 'string') {
    return value.trim() !== ''
  }

  return true
}

function normalizeFileNameSegment(rawValue: string): string {
  const normalized = rawValue.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-')
  return normalized.replace(/^-+|-+$/g, '') || 'axis'
}

function App() {
  const { t } = useI18n()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [rows, setRows] = useState<CsvRow[]>([])
  const [numericColumns, setNumericColumns] = useState<string[]>([])
  const [xColumn, setXColumn] = useState('')
  const [yColumn, setYColumn] = useState('')
  const [datasetName, setDatasetName] = useState('')
  const [showRegression, setShowRegression] = useState(true)
  const [regressionModel, setRegressionModel] = useState<RegressionModel>('linear')
  const [polynomialDegree, setPolynomialDegree] = useState(2)
  const [figureStyleId, setFigureStyleId] = useState<FigureStyleId>(defaultFigureStyleId)
  const [axisScaleMode, setAxisScaleMode] = useState<AxisScaleMode>('zero-inclusive')
  const [showFitEquation, setShowFitEquation] = useState(false)
  const [includeWatermark, setIncludeWatermark] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const points = useMemo(() => {
    if (!xColumn || !yColumn) {
      return []
    }

    return extractScatterPoints(rows, xColumn, yColumn)
  }, [rows, xColumn, yColumn])

  const regression = useMemo(
    () => calculateRegression(points, regressionModel, polynomialDegree),
    [points, regressionModel, polynomialDegree],
  )

  const pearsonR = useMemo(() => calculatePearsonCorrelation(points), [points])
  const scatterSvgText = useMemo(
    () => ({
      emptyPrompt: t('scatter.emptySvgPrompt'),
      ariaLabel: t('scatter.svgAriaLabel'),
      labelR: t('scatter.stats.r'),
      labelRLinear: t('scatter.stats.rLinear'),
      labelRSquared: t('scatter.stats.rSquared'),
      labelFit: t('scatter.stats.fit'),
      fitLinear: t('scatter.stats.fitLinear'),
      fitPolynomial: (degree: number) => t('scatter.stats.fitPoly', { degree }),
      fitNone: t('scatter.stats.fitNone'),
      labelN: t('scatter.stats.n'),
      equationPrefix: t('scatter.equationPrefix'),
      watermarkText: t('watermark.generatedBy'),
    }),
    [t],
  )

  const svgMarkup = useMemo(() => {
    if (!xColumn || !yColumn) {
      return null
    }

    return buildScatterSvg({
      stylePreset: figureStylePresets[figureStyleId],
      includeWatermark,
      axisScaleMode,
      showFitEquation,
      text: scatterSvgText,
      points,
      xLabel: xColumn,
      yLabel: yColumn,
      pearsonR,
      regression,
      showRegression,
    })
  }, [
    points,
    xColumn,
    yColumn,
    pearsonR,
    regression,
    showRegression,
    figureStyleId,
    includeWatermark,
    axisScaleMode,
    showFitEquation,
    scatterSvgText,
  ])

  const exportFileName = useMemo(() => {
    if (!xColumn || !yColumn) {
      return 'oneplot-scatter.svg'
    }

    return `oneplot-${normalizeFileNameSegment(yColumn)}-vs-${normalizeFileNameSegment(xColumn)}.svg`
  }, [xColumn, yColumn])

  const loadParsedData = (
    sourceLabel: string,
    parsedData: ParseResult<CsvRow>,
    parsingFailed: (message: string) => void,
  ) => {
    const severeError = parsedData.errors.find((error) => {
      const message = error.message.toLowerCase()
      return !message.includes('too many fields') && !message.includes('too few fields')
    })

    if (severeError) {
      parsingFailed(t('errors.csvParseFailed', { message: severeError.message }))
      return
    }

    const cleanedRows = parsedData.data
      .map(removeParsedExtras)
      .filter((row) => Object.values(row).some((value) => isNonEmptyCell(value)))

    const headers = (parsedData.meta.fields ?? Object.keys(cleanedRows[0] ?? {})).filter(Boolean)
    const detectedNumericColumns = inferNumericColumns(cleanedRows, headers)

    if (cleanedRows.length === 0 || headers.length === 0) {
      parsingFailed(t('errors.csvEmptyOrNoHeader'))
      return
    }

    if (detectedNumericColumns.length < 2) {
      parsingFailed(t('errors.requireTwoNumericColumns'))
      return
    }

    setRows(cleanedRows)
    setNumericColumns(detectedNumericColumns)
    setXColumn(detectedNumericColumns[0])
    setYColumn(detectedNumericColumns[1])
    setDatasetName(sourceLabel)
    setErrorMessage(null)
  }

  const parseCsvSource = (source: string | File, sourceLabel: string) => {
    setErrorMessage(null)

    Papa.parse<CsvRow>(source, {
      header: true,
      dynamicTyping: true,
      skipEmptyLines: 'greedy',
      complete: (result) => loadParsedData(sourceLabel, result, setErrorMessage),
      error: (error) => setErrorMessage(t('errors.csvParseFailed', { message: error.message })),
    })
  }

  const triggerUpload = () => {
    fileInputRef.current?.click()
  }

  const handleFileSelected = (event: ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0]

    if (selectedFile) {
      parseCsvSource(selectedFile, selectedFile.name)
    }

    event.target.value = ''
  }

  const handleDemoLoad = () => {
    parseCsvSource(DEMO_CSV, 'demo-dataset.csv')
  }

  const hasDataset = rows.length > 0 && numericColumns.length >= 2

  return (
    <div className="app">
      <input
        ref={fileInputRef}
        type="file"
        accept=".csv,text/csv"
        onChange={handleFileSelected}
        hidden
      />

      {!hasDataset ? (
        <UploadPanel
          onUploadClick={triggerUpload}
          onLoadDemo={handleDemoLoad}
          errorMessage={errorMessage}
        />
      ) : (
        <div className="app-shell">
          <header className="app-header">
            <div>
              <p className="app-header__eyebrow">{t('app.headerEyebrow')}</p>
              <h1>OnePlot</h1>
              <p className="app-header__subtitle">{t('app.headerSubtitle')}</p>
            </div>
            <p className="app-header__privacy">{t('app.privacy')}</p>
          </header>

          <div className="workspace">
            <aside className="workspace__sidebar">
              <MappingPanel
                datasetName={datasetName}
                columns={numericColumns}
                xColumn={xColumn}
                yColumn={yColumn}
                totalRows={rows.length}
                validPoints={points.length}
                showRegression={showRegression}
                regressionModel={regressionModel}
                polynomialDegree={polynomialDegree}
                figureStyleId={figureStyleId}
                axisScaleMode={axisScaleMode}
                showFitEquation={showFitEquation}
                includeWatermark={includeWatermark}
                onXColumnChange={setXColumn}
                onYColumnChange={setYColumn}
                onRegressionToggle={setShowRegression}
                onRegressionModelChange={setRegressionModel}
                onPolynomialDegreeChange={setPolynomialDegree}
                onFigureStyleChange={setFigureStyleId}
                onAxisScaleModeChange={setAxisScaleMode}
                onFitEquationToggle={setShowFitEquation}
                onWatermarkToggle={setIncludeWatermark}
                onUploadClick={triggerUpload}
              />
              {errorMessage ? <p className="error-text">{errorMessage}</p> : null}
            </aside>

            <section className="workspace__main">
              <ScatterView svgMarkup={svgMarkup} />
              <div className="workspace__actions">
                <ExportButton svgMarkup={svgMarkup} fileName={exportFileName} />
              </div>
            </section>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
