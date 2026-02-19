import { linearRegression } from 'simple-statistics'
import type { DataPoint, RegressionModel, RegressionResult } from '../types'

export const MAX_POLYNOMIAL_DEGREE = 6

function clamp(value: number, minimum: number, maximum: number): number {
  return Math.max(minimum, Math.min(maximum, value))
}

function normalizePolynomialDegree(rawDegree: number): number {
  if (!Number.isFinite(rawDegree)) {
    return 2
  }

  const rounded = Math.floor(rawDegree)
  return clamp(rounded, 2, MAX_POLYNOMIAL_DEGREE)
}

export function evaluatePolynomial(coefficients: number[], x: number): number {
  return coefficients.reduceRight((accumulator, coefficient) => accumulator * x + coefficient, 0)
}

function calculateRSquared(points: DataPoint[], coefficients: number[]): number {
  const meanY = points.reduce((sum, point) => sum + point.y, 0) / points.length

  const residualSumOfSquares = points.reduce((sum, point) => {
    const predicted = evaluatePolynomial(coefficients, point.x)
    return sum + (point.y - predicted) ** 2
  }, 0)

  const totalSumOfSquares = points.reduce((sum, point) => sum + (point.y - meanY) ** 2, 0)

  let rSquared = totalSumOfSquares === 0 ? 1 : 1 - residualSumOfSquares / totalSumOfSquares

  if (!Number.isFinite(rSquared)) {
    rSquared = 0
  }

  return clamp(rSquared, 0, 1)
}

function solveLinearSystem(matrix: number[][], vector: number[]): number[] | null {
  const size = vector.length
  const augmented = matrix.map((row, index) => [...row, vector[index]])
  const epsilon = 1e-12

  for (let pivot = 0; pivot < size; pivot += 1) {
    let maxRow = pivot

    for (let row = pivot + 1; row < size; row += 1) {
      if (Math.abs(augmented[row][pivot]) > Math.abs(augmented[maxRow][pivot])) {
        maxRow = row
      }
    }

    if (Math.abs(augmented[maxRow][pivot]) < epsilon) {
      return null
    }

    if (maxRow !== pivot) {
      const swapped = augmented[pivot]
      augmented[pivot] = augmented[maxRow]
      augmented[maxRow] = swapped
    }

    const pivotValue = augmented[pivot][pivot]

    for (let column = pivot; column <= size; column += 1) {
      augmented[pivot][column] /= pivotValue
    }

    for (let row = 0; row < size; row += 1) {
      if (row === pivot) {
        continue
      }

      const factor = augmented[row][pivot]

      if (factor === 0) {
        continue
      }

      for (let column = pivot; column <= size; column += 1) {
        augmented[row][column] -= factor * augmented[pivot][column]
      }
    }
  }

  const solution = augmented.map((row) => row[size])
  return solution.every((value) => Number.isFinite(value)) ? solution : null
}

function buildNormalEquation(
  points: DataPoint[],
  degree: number,
): { matrix: number[][]; vector: number[] } {
  const size = degree + 1
  const matrix = Array.from({ length: size }, () => Array.from({ length: size }, () => 0))
  const vector = Array.from({ length: size }, () => 0)

  points.forEach((point) => {
    let xPowRow = 1

    for (let row = 0; row < size; row += 1) {
      vector[row] += point.y * xPowRow

      let xPowColumn = xPowRow

      for (let column = 0; column < size; column += 1) {
        matrix[row][column] += xPowColumn
        xPowColumn *= point.x
      }

      xPowRow *= point.x
    }
  })

  return { matrix, vector }
}

export function calculateLinearRegression(points: DataPoint[]): RegressionResult | null {
  if (points.length < 2) {
    return null
  }

  const pairs = points.map((point) => [point.x, point.y] as [number, number])
  const { m: slope, b: intercept } = linearRegression(pairs)
  const coefficients = [intercept, slope]

  if (coefficients.some((coefficient) => !Number.isFinite(coefficient))) {
    return null
  }

  return {
    model: 'linear',
    degree: 1,
    coefficients,
    rSquared: calculateRSquared(points, coefficients),
  }
}

export function calculatePolynomialRegression(
  points: DataPoint[],
  rawDegree: number,
): RegressionResult | null {
  const degree = normalizePolynomialDegree(rawDegree)

  if (points.length < degree + 1) {
    return null
  }

  const { matrix, vector } = buildNormalEquation(points, degree)
  const coefficients = solveLinearSystem(matrix, vector)

  if (!coefficients) {
    return null
  }

  return {
    model: 'polynomial',
    degree,
    coefficients,
    rSquared: calculateRSquared(points, coefficients),
  }
}

export function calculateRegression(
  points: DataPoint[],
  model: RegressionModel,
  polynomialDegree: number,
): RegressionResult | null {
  if (model === 'linear') {
    return calculateLinearRegression(points)
  }

  return calculatePolynomialRegression(points, polynomialDegree)
}
