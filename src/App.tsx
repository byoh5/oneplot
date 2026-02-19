import { useMemo, useRef, useState, type ChangeEvent } from 'react'
import Papa, { type ParseResult } from 'papaparse'
import './App.css'
import { ExportButton } from './components/ExportButton'
import { MappingPanel } from './components/MappingPanel'
import { ScatterView } from './components/ScatterView'
import { UploadPanel } from './components/UploadPanel'
import { calculateLinearRegression } from './core/regression'
import {
  calculatePearsonCorrelation,
  extractScatterPoints,
  inferNumericColumns,
} from './core/stats'
import { buildScatterSvg } from './render/scatterSvg'
import type { CsvRow } from './types'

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
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [rows, setRows] = useState<CsvRow[]>([])
  const [numericColumns, setNumericColumns] = useState<string[]>([])
  const [xColumn, setXColumn] = useState('')
  const [yColumn, setYColumn] = useState('')
  const [datasetName, setDatasetName] = useState('')
  const [showRegression, setShowRegression] = useState(true)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const points = useMemo(() => {
    if (!xColumn || !yColumn) {
      return []
    }

    return extractScatterPoints(rows, xColumn, yColumn)
  }, [rows, xColumn, yColumn])

  const regression = useMemo(() => calculateLinearRegression(points), [points])

  const pearsonR = useMemo(() => calculatePearsonCorrelation(points), [points])

  const svgMarkup = useMemo(() => {
    if (!xColumn || !yColumn) {
      return null
    }

    return buildScatterSvg({
      points,
      xLabel: xColumn,
      yLabel: yColumn,
      pearsonR,
      regression,
      showRegression,
    })
  }, [points, xColumn, yColumn, pearsonR, regression, showRegression])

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
      parsingFailed(`CSV parsing failed: ${severeError.message}`)
      return
    }

    const cleanedRows = parsedData.data
      .map(removeParsedExtras)
      .filter((row) => Object.values(row).some((value) => isNonEmptyCell(value)))

    const headers = (parsedData.meta.fields ?? Object.keys(cleanedRows[0] ?? {})).filter(Boolean)
    const detectedNumericColumns = inferNumericColumns(cleanedRows, headers)

    if (cleanedRows.length === 0 || headers.length === 0) {
      parsingFailed('This CSV is empty or has no usable header row.')
      return
    }

    if (detectedNumericColumns.length < 2) {
      parsingFailed('At least two numeric columns are required for a scatter plot.')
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
      error: (error) => setErrorMessage(`CSV parsing failed: ${error.message}`),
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
              <p className="app-header__eyebrow">One CSV. One Click. One Perfect Plot.</p>
              <h1>OnePlot</h1>
              <p className="app-header__subtitle">
                Turn your CSV into a journal-ready scatter plot in seconds.
              </p>
            </div>
            <p className="app-header__privacy">
              No login. No server upload. 100% in your browser.
            </p>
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
                onXColumnChange={setXColumn}
                onYColumnChange={setYColumn}
                onRegressionToggle={setShowRegression}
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
