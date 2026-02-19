interface UploadPanelProps {
  onUploadClick: () => void
  onLoadDemo: () => void
  errorMessage: string | null
}

export function UploadPanel({ onUploadClick, onLoadDemo, errorMessage }: UploadPanelProps) {
  return (
    <section className="upload-panel">
      <p className="upload-panel__eyebrow">Stop using Excel for scatter plots.</p>
      <h1>OnePlot</h1>
      <p className="upload-panel__subtitle">Make Journal-Ready Scatter Plots in Seconds</p>
      <div className="upload-panel__actions">
        <button type="button" className="primary-btn" onClick={onUploadClick}>
          Upload CSV
        </button>
        <button type="button" className="secondary-btn" onClick={onLoadDemo}>
          Try Demo Dataset
        </button>
      </div>
      <p className="upload-panel__footnote">No login. No server upload. 100% in your browser.</p>
      {errorMessage ? <p className="error-text">{errorMessage}</p> : null}
    </section>
  )
}
