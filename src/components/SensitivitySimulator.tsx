import { useMemo } from 'react'
import { calculateMetrics } from '../lib/queueing'

interface SensitivitySimulatorProps {
  mu: number
  c: number
  currentLambda: number
}

export function SensitivitySimulator({ mu, c, currentLambda }: SensitivitySimulatorProps) {
  const points = useMemo(() => {
    const maxLambda = c * mu * 1.3
    const steps = 12
    return Array.from({ length: steps }, (_, i) => {
      const lambda = (maxLambda / steps) * (i + 1)
      const metrics = calculateMetrics({ lambda, mu, c })
      return { lambda, wq: metrics.stable ? metrics.wq * 60 : null }
    })
  }, [mu, c])

  const maxWq = Math.max(...points.map((p) => p.wq ?? 0), 1)

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 shadow-xl shadow-black/20">
      <div className="flex items-center gap-2">
        <span className="flex h-6 w-6 items-center justify-center rounded-md bg-amber-400/15 text-xs font-bold text-amber-400">
          3
        </span>
        <h2 className="text-base font-semibold text-white">Sensibilidad ante la demanda</h2>
      </div>
      <p className="mt-1 text-sm text-slate-400">
        Con {c} puesto(s) activo(s), así crece el tiempo de espera en cola (minutos) a medida
        que aumentan las llegadas por hora. La barra resaltada es el escenario actual.
      </p>

      <div className="mt-5 flex h-40 items-end gap-1.5 rounded-xl border border-white/5 bg-black/20 p-4">
        {points.map((point, i) => {
          const isCurrent = Math.abs(point.lambda - currentLambda) < (c * mu * 1.3) / 12 / 2
          const heightPct = point.wq === null ? 100 : Math.max(4, (point.wq / maxWq) * 100)
          return (
            <div
              key={i}
              className="flex flex-1 flex-col items-center gap-1"
              title={`λ≈${point.lambda.toFixed(1)}/h`}
            >
              <div
                className={`w-full rounded-t transition-all ${
                  point.wq === null
                    ? 'bg-red-500/60'
                    : isCurrent
                      ? 'bg-amber-400'
                      : 'bg-amber-400/25'
                }`}
                style={{ height: `${heightPct}%` }}
              />
            </div>
          )
        })}
      </div>
      <div className="mt-2 flex justify-between text-xs text-slate-500">
        <span>Demanda baja</span>
        <span>Demanda al límite de capacidad</span>
      </div>
      <p className="mt-3 text-xs text-slate-500">
        Las barras rojas indican combinaciones donde el sistema colapsaría (ρ ≥ 1) con la
        cantidad de puestos actual.
      </p>
    </div>
  )
}
