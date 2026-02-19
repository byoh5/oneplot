interface MappingPanelProps {
  datasetName: string
  columns: string[]
  xColumn: string
  yColumn: string
  totalRows: number
  validPoints: number
  showRegression: boolean
  onXColumnChange: (column: string) => void
  onYColumnChange: (column: string) => void
  onRegressionToggle: (enabled: boolean) => void
  onUploadClick: () => void
}

export function MappingPanel({
  datasetName,
  columns,
  xColumn,
  yColumn,
  totalRows,
  validPoints,
  showRegression,
  onXColumnChange,
  onYColumnChange,
  onRegressionToggle,
  onUploadClick,
}: MappingPanelProps) {
  return (
    <div className="mapping-panel">
      <div className="mapping-panel__header">
        <h2>Data Mapping</h2>
        <button type="button" className="ghost-btn" onClick={onUploadClick}>
          New CSV
        </button>
      </div>

      <p className="mapping-panel__dataset">Dataset: {datasetName}</p>

      <label className="field-label" htmlFor="x-column">
        X Axis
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
        Y Axis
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
        <span>Linear regression</span>
      </label>

      <div className="mapping-panel__summary">
        <p>Total rows: {totalRows}</p>
        <p>Valid pairs: {validPoints}</p>
      </div>
    </div>
  )
}
