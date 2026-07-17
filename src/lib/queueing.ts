// Motor de cálculo de Teoría de Colas — modelo M/M/c : FCFS/∞/∞ (incluye M/M/1 como caso c=1).

export interface QueueInputs {
  lambda: number // tasa de llegada (clientes/hora)
  mu: number // tasa de servicio por servidor (clientes/hora)
  c: number // número de servidores paralelos
}

export interface QueueMetrics {
  rho: number // utilización del sistema (λ / (c·μ))
  p0: number // probabilidad de que el sistema esté vacío
  lq: number // número esperado de clientes en cola
  ls: number // número esperado de clientes en el sistema
  wq: number // tiempo esperado de espera en cola (horas)
  ws: number // tiempo esperado de espera en el sistema (horas)
  stable: boolean // false si rho >= 1 (el sistema colapsa)
}

function factorial(n: number): number {
  let result = 1
  for (let i = 2; i <= n; i++) result *= i
  return result
}

/** Probabilidad de sistema vacío P0 para M/M/c. */
function computeP0(lambda: number, mu: number, c: number): number {
  const a = lambda / mu
  let sum = 0
  for (let n = 0; n < c; n++) {
    sum += a ** n / factorial(n)
  }
  const lastTerm = a ** c / (factorial(c) * (1 - lambda / (c * mu)))
  return 1 / (sum + lastTerm)
}

/**
 * Calcula las métricas de rendimiento de un sistema M/M/c.
 * Si rho >= 1 el sistema es inestable y las métricas de cola crecen sin límite;
 * en ese caso se devuelven como Infinity y stable=false.
 */
export function calculateMetrics({ lambda, mu, c }: QueueInputs): QueueMetrics {
  const rho = lambda / (c * mu)

  if (rho >= 1 || lambda <= 0 || mu <= 0 || c < 1) {
    return { rho, p0: 0, lq: Infinity, ls: Infinity, wq: Infinity, ws: Infinity, stable: false }
  }

  const p0 = computeP0(lambda, mu, c)
  const a = lambda / mu
  const lq = (p0 * a ** c * rho) / (factorial(c) * (1 - rho) ** 2)
  const ls = lq + a
  const wq = lq / lambda
  const ws = wq + 1 / mu

  return { rho, p0, lq, ls, wq, ws, stable: true }
}

/**
 * Número mínimo de servidores c tal que rho < maxRho (por defecto 0.85),
 * garantizando estabilidad y un margen de seguridad operativo.
 */
export function recommendServers(lambda: number, mu: number, maxRho = 0.85): number {
  let c = Math.ceil(lambda / mu)
  while (lambda / (c * mu) >= maxRho) {
    c++
  }
  return c
}

export interface CostInputs {
  lambda: number
  mu: number
  c1: number // costo de operación por servidor por unidad de tiempo
  c2: number // costo de espera por cliente por unidad de tiempo
  maxServers: number
}

export interface CostRow {
  c: number
  ls: number
  eoc: number
  ewc: number
  etc: number
  stable: boolean
}

/**
 * Modelo de costos ETC(c) = C1*c + C2*Ls(c), evaluado para c = ceil(lambda/mu) .. maxServers,
 * siguiendo la formulación del Objetivo 3 (costos asociados a Teoría de Colas).
 */
export function calculateCostTable({ lambda, mu, c1, c2, maxServers }: CostInputs): CostRow[] {
  const minC = Math.max(1, Math.ceil(lambda / mu))
  const rows: CostRow[] = []
  for (let c = minC; c <= maxServers; c++) {
    const metrics = calculateMetrics({ lambda, mu, c })
    const eoc = c1 * c
    const ewc = metrics.stable ? c2 * metrics.ls : Infinity
    rows.push({ c, ls: metrics.ls, eoc, ewc, etc: eoc + ewc, stable: metrics.stable })
  }
  return rows
}

export function findOptimalC(rows: CostRow[]): CostRow | undefined {
  return rows.filter((r) => r.stable).sort((a, b) => a.etc - b.etc)[0]
}
