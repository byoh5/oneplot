import { useI18n } from '../i18n'

interface ExportButtonProps {
  svgMarkup: string | null
  fileName: string
}

function toDownloadableSvgMarkup(svgMarkup: string): string {
  const parser = new DOMParser()
  const parsed = parser.parseFromString(svgMarkup, 'image/svg+xml')

  if (parsed.querySelector('parsererror')) {
    return `<?xml version="1.0" encoding="UTF-8"?>\n${svgMarkup}`
  }

  const root = parsed.documentElement
  root.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
  root.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink')

  const serialized = new XMLSerializer().serializeToString(root)
  return `<?xml version="1.0" encoding="UTF-8"?>\n${serialized}`
}

export function ExportButton({ svgMarkup, fileName }: ExportButtonProps) {
  const { t } = useI18n()

  const handleDownload = () => {
    if (!svgMarkup) {
      return
    }

    const downloadableMarkup = toDownloadableSvgMarkup(svgMarkup)
    const blob = new Blob([downloadableMarkup], { type: 'image/svg+xml;charset=utf-8' })
    const objectUrl = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = objectUrl
    link.download = fileName

    document.body.append(link)
    link.click()
    link.remove()
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1_000)
  }

  return (
    <button type="button" className="primary-btn" onClick={handleDownload} disabled={!svgMarkup}>
      {t('export.downloadSvg')}
    </button>
  )
}
