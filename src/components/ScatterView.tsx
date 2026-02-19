import { useI18n } from '../i18n'

interface ScatterViewProps {
  svgMarkup: string | null
}

export function ScatterView({ svgMarkup }: ScatterViewProps) {
  const { t } = useI18n()

  if (!svgMarkup) {
    return (
      <div className="scatter-view scatter-view--empty">
        <p>{t('scatter.emptyCard')}</p>
      </div>
    )
  }

  return <div className="scatter-view" dangerouslySetInnerHTML={{ __html: svgMarkup }} />
}
