import { useI18n, type Locale } from '../i18n'

interface UploadPanelProps {
  onUploadClick: () => void
  onLoadDemo: () => void
  errorMessage: string | null
}

export function UploadPanel({ onUploadClick, onLoadDemo, errorMessage }: UploadPanelProps) {
  const { locale, setLocale, t } = useI18n()

  return (
    <section className="upload-panel">
      <div className="upload-panel__language">
        <label className="upload-panel__language-label" htmlFor="upload-language">
          {t('locale.label')}
        </label>
        <select
          id="upload-language"
          value={locale}
          onChange={(event) => setLocale(event.target.value as Locale)}
        >
          <option value="en">{t('locale.en')}</option>
          <option value="ko">{t('locale.ko')}</option>
          <option value="ja">{t('locale.ja')}</option>
          <option value="zh">{t('locale.zh')}</option>
        </select>
      </div>
      <p className="upload-panel__eyebrow">{t('upload.eyebrow')}</p>
      <h1>OnePlot</h1>
      <p className="upload-panel__subtitle">{t('upload.subtitle')}</p>
      <div className="upload-panel__actions">
        <button type="button" className="primary-btn" onClick={onUploadClick}>
          {t('upload.uploadCsv')}
        </button>
        <button type="button" className="secondary-btn" onClick={onLoadDemo}>
          {t('upload.tryDemo')}
        </button>
      </div>
      <p className="upload-panel__footnote">{t('upload.footnote')}</p>
      {errorMessage ? <p className="error-text">{errorMessage}</p> : null}
    </section>
  )
}
