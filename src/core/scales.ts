export interface TickedDomain {
  domain: [number, number]
  ticks: number[]
}

export type AxisScaleMode = 'auto' | 'zero-inclusive' | 'zero-centered'

interface TickDomainOptions {
  tickCount?: number
  paddingRatio?: number
  mode?: AxisScaleMode
}

export interface LinearScale {
  domain: [number, number]
  range: [number, number]
  map: (value: number) => number
}

function niceNumber(range: number, round: boolean): number {
  if (range === 0) {
    return 1
  }

  const exponent = Math.floor(Math.log10(Math.abs(range)))
  const fraction = range / 10 ** exponent
  let niceFraction = 1

  if (round) {
    if (fraction < 1.5) {
      niceFraction = 1
    } else if (fraction < 3) {
      niceFraction = 2
    } else if (fraction < 7) {
      niceFraction = 5
    } else {
      niceFraction = 10
    }
  } else if (fraction <= 1) {
    niceFraction = 1
  } else if (fraction <= 2) {
    niceFraction = 2
  } else if (fraction <= 5) {
    niceFraction = 5
  } else {
    niceFraction = 10
  }

  return niceFraction * 10 ** exponent
}

function roundToStep(value: number, step: number): number {
  if (step === 0) {
    return value
  }

  const precision = Math.max(0, -Math.floor(Math.log10(Math.abs(step))) + 2)
  return Number(value.toFixed(precision))
}

function padDomain(min: number, max: number, paddingRatio: number): [number, number] {
  if (min === max) {
    const padding = min === 0 ? 1 : Math.abs(min) * 0.1
    return [min - padding, max + padding]
  }

  const padding = (max - min) * paddingRatio
  return [min - padding, max + padding]
}

export function createTickDomain(
  values: number[],
  options: TickDomainOptions = {},
): TickedDomain {
  const { tickCount = 5, paddingRatio = 0.08, mode = 'auto' } = options

  if (values.length === 0) {
    return {
      domain: [0, 1],
      ticks: [0, 0.25, 0.5, 0.75, 1],
    }
  }

  const minimum = Math.min(...values)
  const maximum = Math.max(...values)

  let paddedMin = minimum
  let paddedMax = maximum

  if (mode === 'zero-centered') {
    const maxAbsolute = Math.max(Math.abs(minimum), Math.abs(maximum))
    const centeredBound = maxAbsolute === 0 ? 1 : maxAbsolute * (1 + paddingRatio)
    paddedMin = -centeredBound
    paddedMax = centeredBound
  } else {
    const paddedDomain = padDomain(minimum, maximum, paddingRatio)
    paddedMin = paddedDomain[0]
    paddedMax = paddedDomain[1]

    if (mode === 'zero-inclusive') {
      if (minimum >= 0) {
        paddedMin = 0
      } else if (maximum <= 0) {
        paddedMax = 0
      } else {
        paddedMin = Math.min(paddedMin, 0)
        paddedMax = Math.max(paddedMax, 0)
      }
    }
  }

  const targetTickCount = Math.max(2, tickCount)
  const rawRange = Math.max(paddedMax - paddedMin, Number.EPSILON)
  const roughStep = rawRange / (targetTickCount - 1)
  const tickStep = niceNumber(roughStep, true)

  let niceMin = Math.floor(paddedMin / tickStep) * tickStep
  let niceMax = Math.ceil(paddedMax / tickStep) * tickStep

  if (mode === 'zero-centered') {
    const symmetricBound = Math.max(Math.abs(niceMin), Math.abs(niceMax))
    niceMin = -symmetricBound
    niceMax = symmetricBound
  }

  if (niceMin === niceMax) {
    niceMin -= tickStep
    niceMax += tickStep
  }

  const ticks: number[] = []
  const epsilon = tickStep / 1000

  for (let current = niceMin; current <= niceMax + epsilon; current += tickStep) {
    ticks.push(roundToStep(current, tickStep))
  }

  return {
    domain: [roundToStep(niceMin, tickStep), roundToStep(niceMax, tickStep)],
    ticks,
  }
}

export function createLinearScale(
  domain: [number, number],
  range: [number, number],
): LinearScale {
  const [domainStart, domainEnd] = domain
  const [rangeStart, rangeEnd] = range
  const domainSpan = domainEnd - domainStart || 1
  const scaleFactor = (rangeEnd - rangeStart) / domainSpan

  return {
    domain,
    range,
    map: (value: number) => rangeStart + (value - domainStart) * scaleFactor,
  }
}
