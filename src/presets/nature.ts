export const PT_TO_MM = 0.352777778

export function ptToMm(pointValue: number): number {
  return pointValue * PT_TO_MM
}

export const naturePreset = {
  name: 'Nature Default',
  figure: {
    widthMm: 85,
    heightMm: 64,
    marginMm: {
      top: 8,
      right: 6,
      bottom: 12,
      left: 14,
    },
  },
  axis: {
    color: '#222222',
    widthPt: 0.6,
    tickSizeMm: 1.3,
  },
  marker: {
    color: '#2a7f9e',
    strokeColor: '#1f5f77',
    sizePt: 4,
    strokePt: 0.5,
    opacity: 0.75,
  },
  regression: {
    color: '#111111',
    widthPt: 0.8,
  },
  statsBox: {
    fill: '#ffffff',
    stroke: '#d7d7d7',
    textColor: '#1f2933',
  },
  watermark: {
    text: 'Generated with OnePlot.app',
    color: '#6f6f6f',
  },
  typography: {
    fontFamily: '"Noto Sans", Arial, Helvetica, sans-serif',
    axisLabelPt: 8,
    tickLabelPt: 7,
    statsPt: 7,
    watermarkPt: 5,
  },
} as const
