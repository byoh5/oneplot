import { createLinearScale, createTickDomain, type AxisScaleMode } from '../core/scales'
import { evaluatePolynomial } from '../core/regression'
import { formatNumber } from '../core/stats'
import { ptToMm, type FigureStylePreset } from '../presets/nature'
import type { DataPoint, RegressionResult } from '../types'
import { renderAxes, type PlotAreaMm } from './axis'

interface ScatterSvgOptions {
  stylePreset: FigureStylePreset
  includeWatermark: boolean
  axisScaleMode: AxisScaleMode
  showFitEquation: boolean
  text: ScatterSvgText
  points: DataPoint[]
  xLabel: string
  yLabel: string
  pearsonR: number | null
  regression: RegressionResult | null
  showRegression: boolean
}

export interface ScatterSvgText {
  emptyPrompt: string
  ariaLabel: string
  labelR: string
  labelRLinear: string
  labelRSquared: string
  labelFit: string
  fitLinear: string
  fitPolynomial: (degree: number) => string
  fitNone: string
  labelN: string
  equationPrefix: string
  watermarkText: string
}

function escapeXml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;')
}

function formatRegressionEquation(regression: RegressionResult, equationPrefix: string): string {
  const coefficientTolerance = 1e-10
  const terms: string[] = []

  regression.coefficients.forEach((coefficient, degree) => {
    if (!Number.isFinite(coefficient)) {
      return
    }

    if (Math.abs(coefficient) < coefficientTolerance && degree > 0) {
      return
    }

    const value = formatNumber(Math.abs(coefficient), 3)
    const variable = degree === 0 ? '' : degree === 1 ? 'x' : `x^${degree}`
    const term = variable ? `${value}${variable}` : value

    if (terms.length === 0) {
      terms.push(coefficient < 0 ? `-${term}` : term)
      return
    }

    terms.push(coefficient < 0 ? `- ${term}` : `+ ${term}`)
  })

  if (terms.length === 0) {
    return `${equationPrefix} = 0`
  }

  return `${equationPrefix} = ${terms.join(' ')}`
}

function wrapLineByLength(line: string, maxChars: number): string[] {
  if (line.length <= maxChars) {
    return [line]
  }

  const words = line.split(' ')
  const wrapped: string[] = []
  let current = ''

  words.forEach((word) => {
    if (current.length === 0) {
      current = word
      return
    }

    const withNextWord = `${current} ${word}`

    if (withNextWord.length <= maxChars) {
      current = withNextWord
      return
    }

    wrapped.push(current)
    current = word
  })

  if (current.length > 0) {
    wrapped.push(current)
  }

  return wrapped.length > 0 ? wrapped : [line]
}

interface PlotPointMm {
  x: number
  y: number
}

function chooseStatsBoxPosition(
  boxWidthMm: number,
  boxHeightMm: number,
  plotArea: PlotAreaMm,
  plottedPoints: PlotPointMm[],
): { x: number; y: number } {
  const edgePaddingMm = 1
  const topY = plotArea.y + edgePaddingMm
  const bottomY = plotArea.y + plotArea.height - boxHeightMm - edgePaddingMm
  const leftX = plotArea.x + edgePaddingMm
  const rightX = plotArea.x + plotArea.width - boxWidthMm - edgePaddingMm

  const candidates = [
    { x: rightX, y: topY },
    { x: leftX, y: topY },
    { x: rightX, y: bottomY },
    { x: leftX, y: bottomY },
  ]

  const hitPaddingMm = 0.7

  const scored = candidates.map((candidate) => {
    const overlapCount = plottedPoints.reduce((count, point) => {
      const isInsideX =
        point.x >= candidate.x - hitPaddingMm &&
        point.x <= candidate.x + boxWidthMm + hitPaddingMm
      const isInsideY =
        point.y >= candidate.y - hitPaddingMm &&
        point.y <= candidate.y + boxHeightMm + hitPaddingMm

      return isInsideX && isInsideY ? count + 1 : count
    }, 0)

    return { candidate, overlapCount }
  })

  const best = scored.reduce((currentBest, current) =>
    current.overlapCount < currentBest.overlapCount ? current : currentBest,
  )

  return best.candidate
}

function createStatsBox(
  stylePreset: FigureStylePreset,
  text: ScatterSvgText,
  n: number,
  pearsonR: number | null,
  regression: RegressionResult | null,
  plotArea: PlotAreaMm,
  plottedPoints: PlotPointMm[],
  showFitEquation: boolean,
): string {
  const fontFamily = escapeXml(stylePreset.typography.fontFamily)
  const correlationLabel = regression?.model === 'polynomial' ? text.labelRLinear : text.labelR
  const fitLabel = regression
    ? regression.model === 'polynomial'
      ? `${text.labelFit} = ${text.fitPolynomial(regression.degree)}`
      : `${text.labelFit} = ${text.fitLinear}`
    : `${text.labelFit} = ${text.fitNone}`
  const rawLines = [
    `${correlationLabel} = ${formatNumber(pearsonR, 2)}`,
    `${text.labelRSquared} = ${formatNumber(regression?.rSquared ?? null, 2)}`,
    fitLabel,
    `${text.labelN} = ${n}`,
  ]

  if (showFitEquation && regression) {
    rawLines.push(formatRegressionEquation(regression, text.equationPrefix))
  }

  const statsFontSizeMm = ptToMm(stylePreset.typography.statsPt)
  const characterWidthMm = statsFontSizeMm * 0.55
  const maxBoxWidthMm = plotArea.width * 0.45
  const maxLineChars = Math.max(
    18,
    Math.min(42, Math.floor((maxBoxWidthMm - 2.4) / characterWidthMm)),
  )
  const lines = rawLines.flatMap((line) => wrapLineByLength(line, maxLineChars))
  const lineHeightMm = statsFontSizeMm * 1.45
  const paddingMm = 1.2
  const maxLineLength = Math.max(...lines.map((line) => line.length))
  const boxWidthMm = Math.min(
    maxBoxWidthMm,
    Math.max(15, maxLineLength * characterWidthMm + paddingMm * 2),
  )
  const boxHeightMm = lines.length * lineHeightMm + paddingMm * 2

  const { x: boxX, y: boxY } = chooseStatsBoxPosition(
    boxWidthMm,
    boxHeightMm,
    plotArea,
    plottedPoints,
  )

  const textMarkup = lines
    .map((line, index) => {
      const y = boxY + paddingMm + statsFontSizeMm * 0.9 + lineHeightMm * index
      return `<text x="${boxX + paddingMm}" y="${y}" text-anchor="start" fill="${stylePreset.statsBox.textColor}" font-size="${statsFontSizeMm}" font-family="${fontFamily}">${escapeXml(line)}</text>`
    })
    .join('')

  return `
    <g aria-label="statistics-box">
      <rect x="${boxX}" y="${boxY}" width="${boxWidthMm}" height="${boxHeightMm}" fill="${stylePreset.statsBox.fill}" stroke="${stylePreset.statsBox.stroke}" stroke-width="0.2" rx="0.6" />
      ${textMarkup}
    </g>
  `
}

export function buildScatterSvg({
  stylePreset,
  includeWatermark,
  axisScaleMode,
  showFitEquation,
  text,
  points,
  xLabel,
  yLabel,
  pearsonR,
  regression,
  showRegression,
}: ScatterSvgOptions): string {
  const axisLabelSizeMm = ptToMm(stylePreset.typography.axisLabelPt)
  const watermarkFontSizeMm = ptToMm(stylePreset.typography.watermarkPt)
  const fontFamily = escapeXml(stylePreset.typography.fontFamily)

  const {
    widthMm,
    heightMm,
    marginMm: { top, right, bottom, left },
  } = stylePreset.figure

  const plotArea: PlotAreaMm = {
    x: left,
    y: top,
    width: widthMm - left - right,
    height: heightMm - top - bottom,
  }

  if (points.length === 0) {
    return `
      <svg xmlns="http://www.w3.org/2000/svg" width="${widthMm}mm" height="${heightMm}mm" viewBox="0 0 ${widthMm} ${heightMm}">
        <rect x="0" y="0" width="${widthMm}" height="${heightMm}" fill="#ffffff" />
        <text x="${widthMm / 2}" y="${heightMm / 2}" text-anchor="middle" fill="#6b7280" font-size="${axisLabelSizeMm}" font-family="${fontFamily}">
          ${escapeXml(text.emptyPrompt)}
        </text>
      </svg>
    `.trim()
  }

  const xValues = points.map((point) => point.x)
  const yValues = points.map((point) => point.y)

  const xDomain = createTickDomain(xValues, { tickCount: 5, mode: axisScaleMode })
  const yDomain = createTickDomain(yValues, { tickCount: 5, mode: axisScaleMode })

  const xScale = createLinearScale(xDomain.domain, [plotArea.x, plotArea.x + plotArea.width])
  const yScale = createLinearScale(yDomain.domain, [plotArea.y + plotArea.height, plotArea.y])

  const markerRadiusMm = ptToMm(stylePreset.marker.sizePt) / 2
  const markerStrokeMm = ptToMm(stylePreset.marker.strokePt)
  const regressionStrokeMm = ptToMm(stylePreset.regression.widthPt)
  const plottedPoints: PlotPointMm[] = points.map((point) => ({
    x: xScale.map(point.x),
    y: yScale.map(point.y),
  }))

  const pointMarkup = plottedPoints
    .map(
      (point) =>
        `<circle cx="${point.x}" cy="${point.y}" r="${markerRadiusMm}" fill="${stylePreset.marker.color}" fill-opacity="${stylePreset.marker.opacity}" stroke="${stylePreset.marker.strokeColor}" stroke-width="${markerStrokeMm}" />`,
    )
    .join('')

  const regressionMarkup =
    showRegression && regression
      ? (() => {
          const xStart = xDomain.domain[0]
          const xEnd = xDomain.domain[1]
          const sampleCount = regression.model === 'linear' ? 2 : 120
          const pathPoints: string[] = []

          for (let index = 0; index < sampleCount; index += 1) {
            const ratio = index / (sampleCount - 1)
            const xValue = xStart + (xEnd - xStart) * ratio
            const yValue = evaluatePolynomial(regression.coefficients, xValue)

            if (!Number.isFinite(yValue)) {
              continue
            }

            const plotX = xScale.map(xValue)
            const plotY = yScale.map(yValue)

            if (!Number.isFinite(plotX) || !Number.isFinite(plotY)) {
              continue
            }

            pathPoints.push(`${plotX} ${plotY}`)
          }

          if (pathPoints.length < 2) {
            return ''
          }

          const [firstPoint, ...remainingPoints] = pathPoints
          const pathCommands = [
            `M ${firstPoint}`,
            ...remainingPoints.map((point) => `L ${point}`),
          ].join(' ')

          return `<path d="${pathCommands}" fill="none" stroke="${stylePreset.regression.color}" stroke-width="${regressionStrokeMm}" />`
        })()
      : ''

  const axisMarkup = renderAxes({
    stylePreset,
    plotArea,
    xTicks: xDomain.ticks,
    yTicks: yDomain.ticks,
    xLabel,
    yLabel,
    mapX: xScale.map,
    mapY: yScale.map,
  })

  const statsMarkup = createStatsBox(
    stylePreset,
    text,
    points.length,
    pearsonR,
    regression,
    plotArea,
    plottedPoints,
    showRegression && showFitEquation,
  )
  const watermarkMarkup = includeWatermark
    ? `
      <text x="${widthMm / 2}" y="${heightMm - 1.4}" text-anchor="middle" fill="${stylePreset.watermark.color}" font-size="${watermarkFontSizeMm}" font-family="${fontFamily}">
        ${escapeXml(text.watermarkText)}
      </text>
    `
    : ''

  return `
    <svg xmlns="http://www.w3.org/2000/svg" width="${widthMm}mm" height="${heightMm}mm" viewBox="0 0 ${widthMm} ${heightMm}" role="img" aria-label="${escapeXml(text.ariaLabel)}">
      <rect x="0" y="0" width="${widthMm}" height="${heightMm}" fill="#ffffff" />
      <defs>
        <clipPath id="scatter-clip">
          <rect x="${plotArea.x}" y="${plotArea.y}" width="${plotArea.width}" height="${plotArea.height}" />
        </clipPath>
      </defs>

      <g clip-path="url(#scatter-clip)">
        ${pointMarkup}
        ${regressionMarkup}
      </g>

      ${axisMarkup}
      ${statsMarkup}

      ${watermarkMarkup}
    </svg>
  `.trim()
}
