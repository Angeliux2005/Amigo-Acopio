import { describe, expect, it } from 'vitest'
import { calculateCostTable, calculateMetrics, findOptimalC, recommendServers } from './queueing'

describe('calculateMetrics', () => {
  it('matches the reference example 18.9-2 (lambda=17.5, mu=10, c=4)', () => {
    const metrics = calculateMetrics({ lambda: 17.5, mu: 10, c: 4 })
    expect(metrics.stable).toBe(true)
    expect(metrics.ls).toBeCloseTo(1.842, 2)
  })

  it('matches the reference example 18.9-2 for c=2', () => {
    const metrics = calculateMetrics({ lambda: 17.5, mu: 10, c: 2 })
    expect(metrics.ls).toBeCloseTo(7.467, 2)
  })

  it('flags an unstable system when rho >= 1', () => {
    const metrics = calculateMetrics({ lambda: 20, mu: 10, c: 1 })
    expect(metrics.stable).toBe(false)
    expect(metrics.ls).toBe(Infinity)
  })

  it('reduces to M/M/1 behaviour when c=1', () => {
    const metrics = calculateMetrics({ lambda: 5, mu: 8, c: 1 })
    const rho = 5 / 8
    expect(metrics.ls).toBeCloseTo(rho / (1 - rho), 6)
  })

  it('handles finite capacity M/M/c/K and reports blocking probability', () => {
    const metrics = calculateMetrics({ lambda: 2, mu: 1, c: 1, K: 2 })
    expect(metrics.pBlock).toBeGreaterThanOrEqual(0)
    expect(metrics.ls).toBeLessThan(Infinity)
    expect(metrics.wq).toBeLessThan(Infinity)
  })
})

describe('recommendServers', () => {
  it('suggests enough servers to keep utilization below the safety threshold', () => {
    const c = recommendServers(17.5, 10, 0.85)
    expect(17.5 / (c * 10)).toBeLessThan(0.85)
  })
})

describe('calculateCostTable / findOptimalC', () => {
  it('finds c=4 as optimal, matching the reference example (ETC ~= 140.10)', () => {
    const rows = calculateCostTable({ lambda: 17.5, mu: 10, c1: 12, c2: 50, maxServers: 6 })
    const optimal = findOptimalC(rows)
    expect(optimal?.c).toBe(4)
    expect(optimal?.etc).toBeCloseTo(140.1, 1)
  })
})
