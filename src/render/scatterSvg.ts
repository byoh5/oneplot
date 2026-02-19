import { createLinearScale, createTickDomain } from '../core/scales'
import { formatNumber } from '../core/stats'
import { naturePreset, ptToMm } from '../presets/nature'
import type { DataPoint, LinearRegressionResult } from '../types'
import { renderAxes, type PlotAreaMm } from './axis'

interface ScatterSvgOptions {
  points: DataPoint[]
  xLabel: string
  yLabel: string
  pearsonR: number | null
  regression: LinearRegressionResult | null
  showRegression: boolean
}

function escapeXml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;')
}

function createStatsBox(
  n: number,
  pearsonR: number | null,
  regression: LinearRegressionResult | null,
  plotArea: PlotAreaMm,
): string {
  const lines = [
    `r = ${formatNumber(pearsonR, 2)}`,
    `R^2 = ${formatNumber(regression?.rSquared ?? null, 2)}`,
    `n = ${n}`,
  ]

  const lineHeightMm = 3.2
  const paddingMm = 1.5
  const maxLineLength = Math.max(...lines.map((line) => line.length))
  const boxWidthMm = Math.max(18, maxLineLength * 1.3 + paddingMm * 2)
  const boxHeightMm = lines.length * lineHeightMm + paddingMm * 2

  const boxX = plotArea.x + plotArea.width - boxWidthMm - 1
  const boxY = plotArea.y + 1

  const textMarkup = lines
    .map((line, index) => {
      const y = boxY + paddingMm + 2.1 + lineHeightMm * index
      return `<text x="${boxX + paddingMm}" y="${y}" text-anchor="start" fill="${naturePreset.statsBox.textColor}" font-size="${naturePreset.typography.statsPt}pt" font-family="${naturePreset.typography.fontFamily}">${escapeXml(line)}</text>`
    })
    .join('')

  return `
    <g aria-label="statistics-box">
      <rect x="${boxX}" y="${boxY}" width="${boxWidthMm}" height="${boxHeightMm}" fill="${naturePreset.statsBox.fill}" stroke="${naturePreset.statsBox.stroke}" stroke-width="0.2" rx="0.6" />
      ${textMarkup}
    </g>
  `
}

export function buildScatterSvg({
  points,
  xLabel,
  yLabel,
  pearsonR,
  regression,
  showRegression,
}: ScatterSvgOptions): string {
  const {
    widthMm,
    heightMm,
    marginMm: { top, right, bottom, left },
  } = naturePreset.figure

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
        <text x="${widthMm / 2}" y="${heightMm / 2}" text-anchor="middle" fill="#6b7280" font-size="8pt" font-family="${naturePreset.typography.fontFamily}">
          Upload a CSV and choose numeric columns.
        </text>
      </svg>
    `.trim()
  }

  const xValues = points.map((point) => point.x)
  const yValues = points.map((point) => point.y)

  const xDomain = createTickDomain(xValues, 5)
  const yDomain = createTickDomain(yValues, 5)

  const xScale = createLinearScale(xDomain.domain, [plotArea.x, plotArea.x + plotArea.width])
  const yScale = createLinearScale(yDomain.domain, [plotArea.y + plotArea.height, plotArea.y])

  const markerRadiusMm = ptToMm(naturePreset.marker.sizePt) / 2
  const markerStrokeMm = ptToMm(naturePreset.marker.strokePt)
  const regressionStrokeMm = ptToMm(naturePreset.regression.widthPt)

  const pointMarkup = points
    .map((point) => {
      const x = xScale.map(point.x)
      const y = yScale.map(point.y)

      return `<circle cx="${x}" cy="${y}" r="${markerRadiusMm}" fill="${naturePreset.marker.color}" fill-opacity="${naturePreset.marker.opacity}" stroke="${naturePreset.marker.strokeColor}" stroke-width="${markerStrokeMm}" />`
    })
    .join('')

  const regressionMarkup =
    showRegression && regression
      ? (() => {
          const xStart = xDomain.domain[0]
          const xEnd = xDomain.domain[1]
          const yStart = regression.slope * xStart + regression.intercept
          const yEnd = regression.slope * xEnd + regression.intercept

          return `<line x1="${xScale.map(xStart)}" y1="${yScale.map(yStart)}" x2="${xScale.map(xEnd)}" y2="${yScale.map(yEnd)}" stroke="${naturePreset.regression.color}" stroke-width="${regressionStrokeMm}" />`
        })()
      : ''

  const axisMarkup = renderAxes({
    plotArea,
    xTicks: xDomain.ticks,
    yTicks: yDomain.ticks,
    xLabel,
    yLabel,
    mapX: xScale.map,
    mapY: yScale.map,
  })

  const statsMarkup = createStatsBox(points.length, pearsonR, regression, plotArea)

  return `
    <svg xmlns="http://www.w3.org/2000/svg" width="${widthMm}mm" height="${heightMm}mm" viewBox="0 0 ${widthMm} ${heightMm}" role="img" aria-label="Scatter plot">
      <rect x="0" y="0" width="${widthMm}" height="${heightMm}" fill="#ffffff" />
      <clipPath id="scatter-clip">
        <rect x="${plotArea.x}" y="${plotArea.y}" width="${plotArea.width}" height="${plotArea.height}" />
      </clipPath>

      <g clip-path="url(#scatter-clip)">
        ${pointMarkup}
        ${regressionMarkup}
      </g>

      ${axisMarkup}
      ${statsMarkup}

      <text x="${widthMm / 2}" y="${heightMm - 1.4}" text-anchor="middle" fill="${naturePreset.watermark.color}" font-size="${naturePreset.typography.watermarkPt}pt" font-family="${naturePreset.typography.fontFamily}">
        ${escapeXml(naturePreset.watermark.text)}
      </text>
    </svg>
  `.trim()
}
