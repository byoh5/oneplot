import type { AxisScaleMode } from '../core/scales'
import { MAX_POLYNOMIAL_DEGREE } from '../core/regression'
import { figureStyleOptions, type FigureStyleId } from '../presets/nature'
import { useI18n, type Locale, type Translate } from '../i18n'
import type { RegressionModel } from '../types'

interface MappingPanelProps {
  datasetName: string
  columns: string[]
  xColumn: string
  yColumn: string
  totalRows: number
  validPoints: number
  showRegression: boolean
  regressionModel: RegressionModel
  polynomialDegree: number
  figureStyleId: FigureStyleId
  axisScaleMode: AxisScaleMode
  showFitEquation: boolean
  includeWatermark: boolean
  onXColumnChange: (column: string) => void
  onYColumnChange: (column: string) => void
  onRegressionToggle: (enabled: boolean) => void
  onRegressionModelChange: (model: RegressionModel) => void
  onPolynomialDegreeChange: (degree: number) => void
  onFigureStyleChange: (styleId: FigureStyleId) => void
  onAxisScaleModeChange: (mode: AxisScaleMode) => void
  onFitEquationToggle: (enabled: boolean) => void
  onWatermarkToggle: (enabled: boolean) => void
  onUploadClick: () => void
}

function styleLabel(styleId: FigureStyleId, t: Translate): string {
  switch (styleId) {
    case 'nature':
      return t('style.nature.label')
    case 'plos':
      return t('style.plos.label')
    case 'frontiers':
      return t('style.frontiers.label')
    case 'jci':
      return t('style.jci.label')
  }
}

function styleDescription(styleId: FigureStyleId, t: Translate): string {
  switch (styleId) {
    case 'nature':
      return t('style.nature.description')
    case 'plos':
      return t('style.plos.description')
    case 'frontiers':
      return t('style.frontiers.description')
    case 'jci':
      return t('style.jci.description')
  }
}

export function MappingPanel({
  datasetName,
  columns,
  xColumn,
  yColumn,
  totalRows,
  validPoints,
  showRegression,
  regressionModel,
  polynomialDegree,
  figureStyleId,
  axisScaleMode,
  showFitEquation,
  includeWatermark,
  onXColumnChange,
  onYColumnChange,
  onRegressionToggle,
  onRegressionModelChange,
  onPolynomialDegreeChange,
  onFigureStyleChange,
  onAxisScaleModeChange,
  onFitEquationToggle,
  onWatermarkToggle,
  onUploadClick,
}: MappingPanelProps) {
  const { locale, setLocale, t } = useI18n()
  const degreeOptions = Array.from({ length: MAX_POLYNOMIAL_DEGREE - 1 }, (_, index) => index + 2)

  return (
    <div className="mapping-panel">
      <div className="mapping-panel__header">
        <h2>{t('mapping.title')}</h2>
        <button type="button" className="ghost-btn" onClick={onUploadClick}>
          {t('mapping.newCsv')}
        </button>
      </div>

      <p className="mapping-panel__dataset">
        {t('mapping.dataset')}: {datasetName}
      </p>

      <label className="field-label" htmlFor="mapping-language">
        {t('locale.label')}
      </label>
      <select
        id="mapping-language"
        value={locale}
        onChange={(event) => setLocale(event.target.value as Locale)}
      >
        <option value="en">{t('locale.en')}</option>
        <option value="ko">{t('locale.ko')}</option>
        <option value="ja">{t('locale.ja')}</option>
        <option value="zh">{t('locale.zh')}</option>
      </select>

      <label className="field-label" htmlFor="x-column">
        {t('mapping.xAxis')}
      </label>
      <select
        id="x-column"
        value={xColumn}
        onChange={(event) => onXColumnChange(event.target.value)}
      >
        {columns.map((column) => (
          <option key={`x-${column}`} value={column}>
            {column}
          </option>
        ))}
      </select>

      <label className="field-label" htmlFor="y-column">
        {t('mapping.yAxis')}
      </label>
      <select
        id="y-column"
        value={yColumn}
        onChange={(event) => onYColumnChange(event.target.value)}
      >
        {columns.map((column) => (
          <option key={`y-${column}`} value={column}>
            {column}
          </option>
        ))}
      </select>

      <label className="toggle-label" htmlFor="regression-toggle">
        <input
          id="regression-toggle"
          type="checkbox"
          checked={showRegression}
          onChange={(event) => onRegressionToggle(event.target.checked)}
        />
        <span>{t('mapping.showRegression')}</span>
      </label>

      <label className="field-label" htmlFor="regression-model">
        {t('mapping.regressionModel')}
      </label>
      <select
        id="regression-model"
        value={regressionModel}
        onChange={(event) => onRegressionModelChange(event.target.value as RegressionModel)}
        disabled={!showRegression}
      >
        <option value="linear">{t('mapping.linear1st')}</option>
        <option value="polynomial">{t('mapping.polynomial')}</option>
      </select>

      {regressionModel === 'polynomial' ? (
        <>
          <label className="field-label" htmlFor="polynomial-degree">
            {t('mapping.polynomialDegree')}
          </label>
          <select
            id="polynomial-degree"
            value={polynomialDegree}
            onChange={(event) => onPolynomialDegreeChange(Number(event.target.value))}
            disabled={!showRegression}
          >
            {degreeOptions.map((degree) => (
              <option key={`degree-${degree}`} value={degree}>
                {t('mapping.degreeOption', { degree })}
              </option>
            ))}
          </select>
          <p className="mapping-panel__hint">
            {t('mapping.requiresValidPoints', { count: polynomialDegree + 1 })}
          </p>
        </>
      ) : null}

      <label className="field-label" htmlFor="figure-style">
        {t('mapping.figureStyle')}
      </label>
      <select
        id="figure-style"
        value={figureStyleId}
        onChange={(event) => onFigureStyleChange(event.target.value as FigureStyleId)}
      >
        {figureStyleOptions.map((style) => (
          <option key={style.id} value={style.id}>
            {styleLabel(style.id, t)}
          </option>
        ))}
      </select>
      <p className="mapping-panel__hint">{styleDescription(figureStyleId, t)}</p>

      <label className="field-label" htmlFor="axis-scale-mode">
        {t('mapping.axisZeroPolicy')}
      </label>
      <select
        id="axis-scale-mode"
        value={axisScaleMode}
        onChange={(event) => onAxisScaleModeChange(event.target.value as AxisScaleMode)}
      >
        <option value="zero-inclusive">{t('mapping.zeroInclusiveRecommended')}</option>
        <option value="auto">{t('mapping.autoDataDriven')}</option>
        <option value="zero-centered">{t('mapping.zeroCentered')}</option>
      </select>
      <p className="mapping-panel__hint">{t('mapping.zeroPolicyHint')}</p>

      <label className="toggle-label" htmlFor="fit-equation-toggle">
        <input
          id="fit-equation-toggle"
          type="checkbox"
          checked={showFitEquation}
          onChange={(event) => onFitEquationToggle(event.target.checked)}
          disabled={!showRegression}
        />
        <span>{t('mapping.showFitEquation')}</span>
      </label>

      <label className="toggle-label" htmlFor="watermark-toggle">
        <input
          id="watermark-toggle"
          type="checkbox"
          checked={includeWatermark}
          onChange={(event) => onWatermarkToggle(event.target.checked)}
        />
        <span>{t('mapping.includeWatermark')}</span>
      </label>

      <div className="mapping-panel__summary">
        <p>
          {t('mapping.totalRows')}: {totalRows}
        </p>
        <p>
          {t('mapping.validPairs')}: {validPoints}
        </p>
      </div>
    </div>
  )
}
