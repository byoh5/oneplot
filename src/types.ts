export type CsvRow = Record<string, unknown>

export interface DataPoint {
  x: number
  y: number
}

export interface LinearRegressionResult {
  slope: number
  intercept: number
  rSquared: number
}
