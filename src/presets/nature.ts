export const PT_TO_MM = 0.352777778

export function ptToMm(pointValue: number): number {
  return pointValue * PT_TO_MM
}

export interface FigureStylePreset {
  id: FigureStyleId
  label: string
  description: string
  figure: {
    widthMm: number
    heightMm: number
    marginMm: {
      top: number
      right: number
      bottom: number
      left: number
    }
  }
  axis: {
    color: string
    widthPt: number
    tickSizeMm: number
  }
  marker: {
    color: string
    strokeColor: string
    sizePt: number
    strokePt: number
    opacity: number
  }
  regression: {
    color: string
    widthPt: number
  }
  statsBox: {
    fill: string
    stroke: string
    textColor: string
  }
  watermark: {
    text: string
    color: string
  }
  typography: {
    fontFamily: string
    axisLabelPt: number
    tickLabelPt: number
    statsPt: number
    watermarkPt: number
  }
}

export type FigureStyleId = 'nature' | 'plos' | 'frontiers' | 'jci'

export const figureStylePresets: Record<FigureStyleId, FigureStylePreset> = {
  nature: {
    id: 'nature',
    label: 'Nature-style compact',
    description: 'Single-column compact figure with conservative line weights and 6-7 pt text.',
    figure: {
      widthMm: 89,
      heightMm: 66,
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
      fontFamily: 'Arial, Helvetica, sans-serif',
      axisLabelPt: 7,
      tickLabelPt: 6,
      statsPt: 6,
      watermarkPt: 5,
    },
  },
  plos: {
    id: 'plos',
    label: 'PLOS-style wide',
    description: 'Wider layout with 8 pt labels for readability at text-column/full-width figures.',
    figure: {
      widthMm: 132,
      heightMm: 88,
      marginMm: {
        top: 9,
        right: 8,
        bottom: 14,
        left: 16,
      },
    },
    axis: {
      color: '#222222',
      widthPt: 0.8,
      tickSizeMm: 1.5,
    },
    marker: {
      color: '#2f78b7',
      strokeColor: '#1a4e7b',
      sizePt: 4.2,
      strokePt: 0.6,
      opacity: 0.75,
    },
    regression: {
      color: '#111111',
      widthPt: 1.0,
    },
    statsBox: {
      fill: '#ffffff',
      stroke: '#d1d5db',
      textColor: '#1f2933',
    },
    watermark: {
      text: 'Generated with OnePlot.app',
      color: '#6f6f6f',
    },
    typography: {
      fontFamily: 'Arial, Helvetica, sans-serif',
      axisLabelPt: 8,
      tickLabelPt: 8,
      statsPt: 7,
      watermarkPt: 5,
    },
  },
  frontiers: {
    id: 'frontiers',
    label: 'Frontiers-style bold',
    description: 'Larger text and heavier strokes optimized for strict minimum-size readability.',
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
      color: '#1f2933',
      widthPt: 2,
      tickSizeMm: 1.6,
    },
    marker: {
      color: '#2a7f9e',
      strokeColor: '#1f5f77',
      sizePt: 4.6,
      strokePt: 1,
      opacity: 0.72,
    },
    regression: {
      color: '#111111',
      widthPt: 2.2,
    },
    statsBox: {
      fill: '#ffffff',
      stroke: '#d1d5db',
      textColor: '#111827',
    },
    watermark: {
      text: 'Generated with OnePlot.app',
      color: '#6f6f6f',
    },
    typography: {
      fontFamily: 'Arial, Helvetica, sans-serif',
      axisLabelPt: 8,
      tickLabelPt: 8,
      statsPt: 8,
      watermarkPt: 5,
    },
  },
  jci: {
    id: 'jci',
    label: 'JCI-style standard',
    description: 'Balanced journal layout with Helvetica/Arial and 8 pt annotation baseline.',
    figure: {
      widthMm: 90,
      heightMm: 68,
      marginMm: {
        top: 9,
        right: 7,
        bottom: 13,
        left: 15,
      },
    },
    axis: {
      color: '#222222',
      widthPt: 0.8,
      tickSizeMm: 1.4,
    },
    marker: {
      color: '#2f78b7',
      strokeColor: '#194a74',
      sizePt: 4.2,
      strokePt: 0.6,
      opacity: 0.75,
    },
    regression: {
      color: '#111111',
      widthPt: 1,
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
      fontFamily: 'Helvetica, Arial, sans-serif',
      axisLabelPt: 8,
      tickLabelPt: 8,
      statsPt: 7,
      watermarkPt: 5,
    },
  },
}

export const defaultFigureStyleId: FigureStyleId = 'nature'

export const figureStyleOptions: FigureStylePreset[] = [
  figureStylePresets.nature,
  figureStylePresets.plos,
  figureStylePresets.frontiers,
  figureStylePresets.jci,
]

export const naturePreset = figureStylePresets.nature
