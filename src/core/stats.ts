import { sampleCorrelation } from 'simple-statistics'
import type { CsvRow, DataPoint } from '../types'

function isBlankString(value: unknown): boolean {
  return typeof value === 'string' && value.trim() === ''
}

export function toFiniteNumber(value: unknown): number | null {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : null
  }

  if (typeof value === 'string') {
    const trimmed = value.trim()

    if (trimmed === '') {
      return null
    }

    const parsed = Number(trimmed)
    return Number.isFinite(parsed) ? parsed : null
  }

  return null
}

export function inferNumericColumns(rows: CsvRow[], headers: string[]): string[] {
  return headers.filter((header) => {
    let nonEmptyCount = 0
    let numericCount = 0

    rows.forEach((row) => {
      const rawValue = row[header]

      if (rawValue === undefined || rawValue === null || isBlankString(rawValue)) {
        return
      }

      nonEmptyCount += 1

      if (toFiniteNumber(rawValue) !== null) {
        numericCount += 1
      }
    })

    if (nonEmptyCount === 0) {
      return false
    }

    return numericCount >= 2 && numericCount / nonEmptyCount >= 0.6
  })
}

export function extractScatterPoints(rows: CsvRow[], xKey: string, yKey: string): DataPoint[] {
  return rows.flatMap((row) => {
    const x = toFiniteNumber(row[xKey])
    const y = toFiniteNumber(row[yKey])

    if (x === null || y === null) {
      return []
    }

    return [{ x, y }]
  })
}

export function calculatePearsonCorrelation(points: DataPoint[]): number | null {
  if (points.length < 2) {
    return null
  }

  const xValues = points.map((point) => point.x)
  const yValues = points.map((point) => point.y)

  try {
    const correlation = sampleCorrelation(xValues, yValues)
    return Number.isFinite(correlation) ? correlation : null
  } catch {
    return null
  }
}

export function formatNumber(value: number | null, digits = 2): string {
  if (value === null || Number.isNaN(value)) {
    return 'NA'
  }

  if (Math.abs(value) >= 1_000_000 || (Math.abs(value) > 0 && Math.abs(value) < 0.001)) {
    return value.toExponential(2)
  }

  return value
    .toFixed(digits)
    .replace(/\.0+$/, '')
    .replace(/(\.\d*?)0+$/, '$1')
}
