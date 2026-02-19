interface ScatterViewProps {
  svgMarkup: string | null
}

export function ScatterView({ svgMarkup }: ScatterViewProps) {
  if (!svgMarkup) {
    return (
      <div className="scatter-view scatter-view--empty">
        <p>Upload data and choose numeric columns to generate a scatter plot.</p>
      </div>
    )
  }

  return <div className="scatter-view" dangerouslySetInnerHTML={{ __html: svgMarkup }} />
}
