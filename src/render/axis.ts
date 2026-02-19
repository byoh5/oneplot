import { naturePreset, ptToMm } from '../presets/nature'

export interface PlotAreaMm {
  x: number
  y: number
  width: number
  height: number
}

interface AxisRenderParams {
  plotArea: PlotAreaMm
  xTicks: number[]
  yTicks: number[]
  xLabel: string
  yLabel: string
  mapX: (value: number) => number
  mapY: (value: number) => number
}

function escapeXml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;')
}

function formatTickLabel(value: number): string {
  const absolute = Math.abs(value)

  if (absolute >= 1_000_000 || (absolute > 0 && absolute < 0.001)) {
    return value.toExponential(1)
  }

  if (Number.isInteger(value)) {
    return `${value}`
  }

  if (absolute >= 100) {
    return value.toFixed(0)
  }

  if (absolute >= 10) {
    return value.toFixed(1).replace(/\.0$/, '')
  }

  return value
    .toFixed(2)
    .replace(/\.0+$/, '')
    .replace(/(\.\d*?)0+$/, '$1')
}

export function renderAxes({
  plotArea,
  xTicks,
  yTicks,
  xLabel,
  yLabel,
  mapX,
  mapY,
}: AxisRenderParams): string {
  const axisWidthMm = ptToMm(naturePreset.axis.widthPt)
  const tickSizeMm = naturePreset.axis.tickSizeMm
  const axisColor = naturePreset.axis.color
  const baseY = plotArea.y + plotArea.height
  const yLabelX = plotArea.x - 9
  const yLabelY = plotArea.y + plotArea.height / 2

  const xTickMarkup = xTicks
    .map((tick) => {
      const x = mapX(tick)

      return `
        <line x1="${x}" y1="${baseY}" x2="${x}" y2="${baseY + tickSizeMm}" stroke="${axisColor}" stroke-width="${axisWidthMm}" />
        <text x="${x}" y="${baseY + tickSizeMm + 2.7}" text-anchor="middle" fill="${axisColor}" font-size="${naturePreset.typography.tickLabelPt}pt" font-family="${naturePreset.typography.fontFamily}">${formatTickLabel(tick)}</text>
      `
    })
    .join('')

  const yTickMarkup = yTicks
    .map((tick) => {
      const y = mapY(tick)

      return `
        <line x1="${plotArea.x}" y1="${y}" x2="${plotArea.x - tickSizeMm}" y2="${y}" stroke="${axisColor}" stroke-width="${axisWidthMm}" />
        <text x="${plotArea.x - tickSizeMm - 1.1}" y="${y + 0.85}" text-anchor="end" fill="${axisColor}" font-size="${naturePreset.typography.tickLabelPt}pt" font-family="${naturePreset.typography.fontFamily}">${formatTickLabel(tick)}</text>
      `
    })
    .join('')

  return `
    <g aria-label="axes">
      <line x1="${plotArea.x}" y1="${baseY}" x2="${plotArea.x + plotArea.width}" y2="${baseY}" stroke="${axisColor}" stroke-width="${axisWidthMm}" />
      <line x1="${plotArea.x}" y1="${plotArea.y}" x2="${plotArea.x}" y2="${baseY}" stroke="${axisColor}" stroke-width="${axisWidthMm}" />
      ${xTickMarkup}
      ${yTickMarkup}
      <text x="${plotArea.x + plotArea.width / 2}" y="${baseY + 8}" text-anchor="middle" fill="${axisColor}" font-size="${naturePreset.typography.axisLabelPt}pt" font-family="${naturePreset.typography.fontFamily}">${escapeXml(xLabel)}</text>
      <text x="${yLabelX}" y="${yLabelY}" transform="rotate(-90 ${yLabelX} ${yLabelY})" text-anchor="middle" fill="${axisColor}" font-size="${naturePreset.typography.axisLabelPt}pt" font-family="${naturePreset.typography.fontFamily}">${escapeXml(yLabel)}</text>
    </g>
  `
}
