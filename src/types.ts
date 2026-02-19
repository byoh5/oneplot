export type CsvRow = Record<string, unknown>

export interface DataPoint {
  x: number
  y: number
}

export type RegressionModel = 'linear' | 'polynomial'

export interface RegressionResult {
  model: RegressionModel
  degree: number
  coefficients: number[]
  rSquared: number
}
