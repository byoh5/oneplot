import { linearRegression } from 'simple-statistics'
import type { DataPoint, LinearRegressionResult } from '../types'

export function calculateLinearRegression(points: DataPoint[]): LinearRegressionResult | null {
  if (points.length < 2) {
    return null
  }

  const pairs = points.map((point) => [point.x, point.y] as [number, number])
  const { m: slope, b: intercept } = linearRegression(pairs)
  const meanY = points.reduce((sum, point) => sum + point.y, 0) / points.length

  const residualSumOfSquares = points.reduce((sum, point) => {
    const predicted = slope * point.x + intercept
    return sum + (point.y - predicted) ** 2
  }, 0)

  const totalSumOfSquares = points.reduce((sum, point) => sum + (point.y - meanY) ** 2, 0)

  let rSquared = totalSumOfSquares === 0 ? 1 : 1 - residualSumOfSquares / totalSumOfSquares

  if (!Number.isFinite(rSquared)) {
    rSquared = 0
  }

  rSquared = Math.max(0, Math.min(1, rSquared))

  return {
    slope,
    intercept,
    rSquared,
  }
}
