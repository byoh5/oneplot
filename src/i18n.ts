import {
  createElement,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'

const enTranslations = {
  'locale.label': 'Language',
  'locale.en': 'English',
  'locale.ko': 'Korean',
  'locale.ja': 'Japanese',
  'locale.zh': 'Chinese (Simplified)',
  'upload.eyebrow': 'Stop using Excel for scatter plots.',
  'upload.subtitle': 'Make Journal-Ready Scatter Plots in Seconds',
  'upload.uploadCsv': 'Upload CSV',
  'upload.tryDemo': 'Try Demo Dataset',
  'upload.footnote': 'No login. No server upload. 100% in your browser.',
  'app.headerEyebrow': 'One CSV. One Click. One Perfect Plot.',
  'app.headerSubtitle': 'Turn your CSV into a journal-ready scatter plot in seconds.',
  'app.privacy': 'No login. No server upload. 100% in your browser.',
  'mapping.title': 'Data Mapping',
  'mapping.newCsv': 'New CSV',
  'mapping.dataset': 'Dataset',
  'mapping.xAxis': 'X Axis',
  'mapping.yAxis': 'Y Axis',
  'mapping.showRegression': 'Show regression fit',
  'mapping.regressionModel': 'Regression Model',
  'mapping.linear1st': 'Linear (1st order)',
  'mapping.polynomial': 'Polynomial',
  'mapping.polynomialDegree': 'Polynomial Degree',
  'mapping.degreeOption': 'Degree {{degree}}',
  'mapping.requiresValidPoints': 'Requires at least {{count}} valid points.',
  'mapping.figureStyle': 'Figure Style',
  'mapping.axisZeroPolicy': 'Axis Zero Policy',
  'mapping.zeroInclusiveRecommended': 'Include 0 on both axes (Recommended)',
  'mapping.autoDataDriven': 'Auto (data-driven ticks)',
  'mapping.zeroCentered': 'Center both axes at 0',
  'mapping.zeroPolicyHint':
    'Use centered mode for signed-change data; use include-0 for concentration/count style plots.',
  'mapping.showFitEquation': 'Show fit equation',
  'mapping.includeWatermark': 'Include watermark',
  'mapping.totalRows': 'Total rows',
  'mapping.validPairs': 'Valid pairs',
  'style.nature.label': 'Nature-style compact',
  'style.nature.description':
    'Single-column compact figure with conservative line weights and 6-7 pt text.',
  'style.plos.label': 'PLOS-style wide',
  'style.plos.description':
    'Wider layout with 8 pt labels for readability at text-column/full-width figures.',
  'style.frontiers.label': 'Frontiers-style bold',
  'style.frontiers.description':
    'Larger text and heavier strokes optimized for strict minimum-size readability.',
  'style.jci.label': 'JCI-style standard',
  'style.jci.description':
    'Balanced journal layout with Helvetica/Arial and 8 pt annotation baseline.',
  'scatter.emptyCard': 'Upload data and choose numeric columns to generate a scatter plot.',
  'scatter.emptySvgPrompt': 'Upload a CSV and choose numeric columns.',
  'scatter.svgAriaLabel': 'Scatter plot',
  'scatter.stats.r': 'r',
  'scatter.stats.rLinear': 'r (linear)',
  'scatter.stats.rSquared': 'R^2',
  'scatter.stats.fit': 'fit',
  'scatter.stats.fitLinear': 'linear',
  'scatter.stats.fitPoly': 'poly (d={{degree}})',
  'scatter.stats.fitNone': 'none',
  'scatter.stats.n': 'n',
  'scatter.equationPrefix': 'y',
  'watermark.generatedBy': 'Generated with OnePlot.app',
  'export.downloadSvg': 'Download SVG',
  'errors.csvParseFailed': 'CSV parsing failed: {{message}}',
  'errors.csvEmptyOrNoHeader': 'This CSV is empty or has no usable header row.',
  'errors.requireTwoNumericColumns': 'At least two numeric columns are required for a scatter plot.',
} as const

type TranslationKey = keyof typeof enTranslations
type TranslationDictionary = Record<TranslationKey, string>
type TranslationParams = Record<string, string | number>

const koTranslations: TranslationDictionary = {
  'locale.label': '언어',
  'locale.en': '영어',
  'locale.ko': '한국어',
  'locale.ja': '일본어',
  'locale.zh': '중국어(간체)',
  'upload.eyebrow': '산점도를 위해 더 이상 엑셀에 의존하지 마세요.',
  'upload.subtitle': '몇 초 만에 저널 제출용 산점도를 만드세요',
  'upload.uploadCsv': 'CSV 업로드',
  'upload.tryDemo': '데모 데이터셋 사용',
  'upload.footnote': '로그인 없음. 서버 업로드 없음. 100% 브라우저 내 처리.',
  'app.headerEyebrow': '한 개의 CSV. 한 번의 클릭. 완성된 그래프.',
  'app.headerSubtitle': 'CSV를 몇 초 만에 저널 제출용 산점도로 변환하세요.',
  'app.privacy': '로그인 없음. 서버 업로드 없음. 100% 브라우저 내 처리.',
  'mapping.title': '데이터 매핑',
  'mapping.newCsv': '새 CSV',
  'mapping.dataset': '데이터셋',
  'mapping.xAxis': 'X축',
  'mapping.yAxis': 'Y축',
  'mapping.showRegression': '회귀선 표시',
  'mapping.regressionModel': '회귀 모델',
  'mapping.linear1st': '선형 (1차)',
  'mapping.polynomial': '다항식',
  'mapping.polynomialDegree': '다항 차수',
  'mapping.degreeOption': '{{degree}}차',
  'mapping.requiresValidPoints': '최소 {{count}}개의 유효한 점이 필요합니다.',
  'mapping.figureStyle': '그림 스타일',
  'mapping.axisZeroPolicy': '축의 0 기준 정책',
  'mapping.zeroInclusiveRecommended': '두 축 모두 0 포함 (권장)',
  'mapping.autoDataDriven': '자동 (데이터 기반 눈금)',
  'mapping.zeroCentered': '두 축을 0 중심으로 맞춤',
  'mapping.zeroPolicyHint':
    '변화량처럼 부호가 있는 데이터는 0 중심, 농도/카운트는 0 포함이 적합합니다.',
  'mapping.showFitEquation': '적합식 표시',
  'mapping.includeWatermark': '워터마크 포함',
  'mapping.totalRows': '전체 행',
  'mapping.validPairs': '유효 쌍',
  'style.nature.label': 'Nature 스타일(컴팩트)',
  'style.nature.description': '단일 컬럼에 맞춘 컴팩트 레이아웃, 6-7pt 글자 기준.',
  'style.plos.label': 'PLOS 스타일(와이드)',
  'style.plos.description': '넓은 레이아웃과 8pt 글자로 본문/전체 폭 그림에 적합.',
  'style.frontiers.label': 'Frontiers 스타일(볼드)',
  'style.frontiers.description': '엄격한 최소 가독성을 고려한 큰 글자와 굵은 선.',
  'style.jci.label': 'JCI 스타일(표준)',
  'style.jci.description': 'Helvetica/Arial 기반의 균형 잡힌 저널 스타일.',
  'scatter.emptyCard': '데이터 업로드 후 숫자형 열을 선택하면 산점도를 생성합니다.',
  'scatter.emptySvgPrompt': 'CSV를 업로드하고 숫자형 열을 선택하세요.',
  'scatter.svgAriaLabel': '산점도',
  'scatter.stats.r': 'r',
  'scatter.stats.rLinear': 'r (선형)',
  'scatter.stats.rSquared': 'R^2',
  'scatter.stats.fit': '적합',
  'scatter.stats.fitLinear': '선형',
  'scatter.stats.fitPoly': '다항 (차수={{degree}})',
  'scatter.stats.fitNone': '없음',
  'scatter.stats.n': 'n',
  'scatter.equationPrefix': 'y',
  'watermark.generatedBy': 'OnePlot.app 생성',
  'export.downloadSvg': 'SVG 다운로드',
  'errors.csvParseFailed': 'CSV 파싱 실패: {{message}}',
  'errors.csvEmptyOrNoHeader': 'CSV가 비어 있거나 사용할 수 있는 헤더 행이 없습니다.',
  'errors.requireTwoNumericColumns': '산점도를 위해서는 최소 2개의 숫자형 열이 필요합니다.',
}

const jaTranslations: TranslationDictionary = {
  'locale.label': '言語',
  'locale.en': '英語',
  'locale.ko': '韓国語',
  'locale.ja': '日本語',
  'locale.zh': '中国語（簡体字）',
  'upload.eyebrow': '散布図作成にExcelを使い続ける必要はありません。',
  'upload.subtitle': '数秒で投稿用の散布図を作成',
  'upload.uploadCsv': 'CSVをアップロード',
  'upload.tryDemo': 'デモデータセットを試す',
  'upload.footnote': 'ログイン不要。サーバーアップロード不要。100%ブラウザ内処理。',
  'app.headerEyebrow': '1つのCSV。1クリック。1枚の完成図。',
  'app.headerSubtitle': 'CSVを数秒で投稿用の散布図に変換します。',
  'app.privacy': 'ログイン不要。サーバーアップロード不要。100%ブラウザ内処理。',
  'mapping.title': 'データマッピング',
  'mapping.newCsv': '新しいCSV',
  'mapping.dataset': 'データセット',
  'mapping.xAxis': 'X軸',
  'mapping.yAxis': 'Y軸',
  'mapping.showRegression': '回帰フィットを表示',
  'mapping.regressionModel': '回帰モデル',
  'mapping.linear1st': '線形（1次）',
  'mapping.polynomial': '多項式',
  'mapping.polynomialDegree': '多項式の次数',
  'mapping.degreeOption': '次数 {{degree}}',
  'mapping.requiresValidPoints': '少なくとも{{count}}個の有効な点が必要です。',
  'mapping.figureStyle': '図スタイル',
  'mapping.axisZeroPolicy': '軸の0基準',
  'mapping.zeroInclusiveRecommended': '両軸に0を含める（推奨）',
  'mapping.autoDataDriven': '自動（データ駆動）',
  'mapping.zeroCentered': '両軸を0中心にする',
  'mapping.zeroPolicyHint':
    '符号付き変化量には0中心、濃度/カウントには0含有モードが適しています。',
  'mapping.showFitEquation': 'フィット式を表示',
  'mapping.includeWatermark': 'ウォーターマークを含める',
  'mapping.totalRows': '総行数',
  'mapping.validPairs': '有効ペア',
  'style.nature.label': 'Natureスタイル（コンパクト）',
  'style.nature.description': '単一カラム向け、6-7pt文字を想定したコンパクト設計。',
  'style.plos.label': 'PLOSスタイル（ワイド）',
  'style.plos.description': '幅広レイアウトと8pt文字で可読性を確保。',
  'style.frontiers.label': 'Frontiersスタイル（太め）',
  'style.frontiers.description': '最小可読性を重視した大きめ文字と太い線。',
  'style.jci.label': 'JCIスタイル（標準）',
  'style.jci.description': 'Helvetica/Arialをベースにしたバランス型。',
  'scatter.emptyCard': 'データをアップロードして数値列を選択すると散布図を生成します。',
  'scatter.emptySvgPrompt': 'CSVをアップロードして数値列を選択してください。',
  'scatter.svgAriaLabel': '散布図',
  'scatter.stats.r': 'r',
  'scatter.stats.rLinear': 'r（線形）',
  'scatter.stats.rSquared': 'R^2',
  'scatter.stats.fit': 'fit',
  'scatter.stats.fitLinear': '線形',
  'scatter.stats.fitPoly': '多項式（d={{degree}}）',
  'scatter.stats.fitNone': 'なし',
  'scatter.stats.n': 'n',
  'scatter.equationPrefix': 'y',
  'watermark.generatedBy': 'OnePlot.app で生成',
  'export.downloadSvg': 'SVGをダウンロード',
  'errors.csvParseFailed': 'CSV解析に失敗しました: {{message}}',
  'errors.csvEmptyOrNoHeader': 'CSVが空、または使用可能なヘッダー行がありません。',
  'errors.requireTwoNumericColumns': '散布図には数値列が2つ以上必要です。',
}

const zhTranslations: TranslationDictionary = {
  'locale.label': '语言',
  'locale.en': '英语',
  'locale.ko': '韩语',
  'locale.ja': '日语',
  'locale.zh': '中文（简体）',
  'upload.eyebrow': '别再用 Excel 画散点图了。',
  'upload.subtitle': '几秒内生成可投稿的散点图',
  'upload.uploadCsv': '上传 CSV',
  'upload.tryDemo': '试用示例数据',
  'upload.footnote': '无需登录。无需上传服务器。100% 浏览器本地处理。',
  'app.headerEyebrow': '一个 CSV。一次点击。一张成图。',
  'app.headerSubtitle': '几秒内将 CSV 转为可投稿的散点图。',
  'app.privacy': '无需登录。无需上传服务器。100% 浏览器本地处理。',
  'mapping.title': '数据映射',
  'mapping.newCsv': '新建 CSV',
  'mapping.dataset': '数据集',
  'mapping.xAxis': 'X 轴',
  'mapping.yAxis': 'Y 轴',
  'mapping.showRegression': '显示回归拟合',
  'mapping.regressionModel': '回归模型',
  'mapping.linear1st': '线性（1阶）',
  'mapping.polynomial': '多项式',
  'mapping.polynomialDegree': '多项式阶数',
  'mapping.degreeOption': '{{degree}} 阶',
  'mapping.requiresValidPoints': '至少需要 {{count}} 个有效点。',
  'mapping.figureStyle': '图形样式',
  'mapping.axisZeroPolicy': '坐标轴 0 策略',
  'mapping.zeroInclusiveRecommended': '两轴都包含 0（推荐）',
  'mapping.autoDataDriven': '自动（按数据）',
  'mapping.zeroCentered': '两轴以 0 为中心',
  'mapping.zeroPolicyHint': '有正负变化的数据用 0 居中；浓度/计数类数据用包含 0 更合适。',
  'mapping.showFitEquation': '显示拟合方程',
  'mapping.includeWatermark': '包含水印',
  'mapping.totalRows': '总行数',
  'mapping.validPairs': '有效配对',
  'style.nature.label': 'Nature 风格（紧凑）',
  'style.nature.description': '单栏紧凑布局，适合 6-7pt 字号。',
  'style.plos.label': 'PLOS 风格（宽版）',
  'style.plos.description': '更宽布局与 8pt 文字，适合正文栏/整页宽图。',
  'style.frontiers.label': 'Frontiers 风格（加粗）',
  'style.frontiers.description': '更大字号与更粗线条，强调最小可读性。',
  'style.jci.label': 'JCI 风格（标准）',
  'style.jci.description': '基于 Helvetica/Arial 的均衡期刊风格。',
  'scatter.emptyCard': '上传数据并选择数值列后即可生成散点图。',
  'scatter.emptySvgPrompt': '请上传 CSV 并选择数值列。',
  'scatter.svgAriaLabel': '散点图',
  'scatter.stats.r': 'r',
  'scatter.stats.rLinear': 'r（线性）',
  'scatter.stats.rSquared': 'R^2',
  'scatter.stats.fit': '拟合',
  'scatter.stats.fitLinear': '线性',
  'scatter.stats.fitPoly': '多项式（d={{degree}}）',
  'scatter.stats.fitNone': '无',
  'scatter.stats.n': 'n',
  'scatter.equationPrefix': 'y',
  'watermark.generatedBy': '由 OnePlot.app 生成',
  'export.downloadSvg': '下载 SVG',
  'errors.csvParseFailed': 'CSV 解析失败：{{message}}',
  'errors.csvEmptyOrNoHeader': 'CSV 为空或没有可用的表头行。',
  'errors.requireTwoNumericColumns': '散点图至少需要两个数值列。',
}

export type Locale = 'en' | 'ko' | 'ja' | 'zh'

const translations: Record<Locale, TranslationDictionary> = {
  en: enTranslations,
  ko: koTranslations,
  ja: jaTranslations,
  zh: zhTranslations,
}

const LOCALE_STORAGE_KEY = 'oneplot-locale'

function isLocale(value: string): value is Locale {
  return value === 'en' || value === 'ko' || value === 'ja' || value === 'zh'
}

function detectInitialLocale(): Locale {
  if (typeof window === 'undefined') {
    return 'en'
  }

  const persisted = window.localStorage.getItem(LOCALE_STORAGE_KEY)

  if (persisted && isLocale(persisted)) {
    return persisted
  }

  const browserLanguage = window.navigator.language.toLowerCase()

  if (browserLanguage.startsWith('ko')) {
    return 'ko'
  }

  if (browserLanguage.startsWith('ja')) {
    return 'ja'
  }

  if (browserLanguage.startsWith('zh')) {
    return 'zh'
  }

  return 'en'
}

function applyInterpolation(template: string, params?: TranslationParams): string {
  if (!params) {
    return template
  }

  return template.replaceAll(/\{\{(\w+)\}\}/g, (fullMatch, token: string) => {
    const value = params[token]
    return value === undefined ? fullMatch : String(value)
  })
}

export type Translate = (key: TranslationKey, params?: TranslationParams) => string

interface I18nContextValue {
  locale: Locale
  setLocale: (locale: Locale) => void
  t: Translate
}

const I18nContext = createContext<I18nContextValue | null>(null)

interface I18nProviderProps {
  children: ReactNode
}

export function I18nProvider({ children }: I18nProviderProps) {
  const [locale, setLocale] = useState<Locale>(detectInitialLocale)

  useEffect(() => {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, locale)
  }, [locale])

  const t: Translate = useCallback(
    (key, params) => applyInterpolation(translations[locale][key], params),
    [locale],
  )

  const contextValue = useMemo(() => ({ locale, setLocale, t }), [locale, t])

  return createElement(I18nContext.Provider, { value: contextValue }, children)
}

export function useI18n(): I18nContextValue {
  const context = useContext(I18nContext)

  if (!context) {
    throw new Error('useI18n must be used inside I18nProvider')
  }

  return context
}
