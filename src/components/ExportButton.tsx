interface ExportButtonProps {
  svgMarkup: string | null
  fileName: string
}

export function ExportButton({ svgMarkup, fileName }: ExportButtonProps) {
  const handleDownload = () => {
    if (!svgMarkup) {
      return
    }

    const blob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' })
    const objectUrl = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = objectUrl
    link.download = fileName

    document.body.append(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(objectUrl)
  }

  return (
    <button type="button" className="primary-btn" onClick={handleDownload} disabled={!svgMarkup}>
      Download SVG
    </button>
  )
}
