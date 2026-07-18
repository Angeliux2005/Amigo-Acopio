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
    const generated = Array.from({ length: steps }, (_, i) => {
      const lambda = (maxLambda / steps) * (i + 1)
      const metrics = calculateMetrics({ lambda, mu, c })
      const wqMinutes = metrics.stable ? metrics.wq * 60 : null
      return {
        lambda,
        wqMinutes,
        isUnstable: !metrics.stable,
      }
    })
    const nearestCurrentIndex = generated.reduce((bestIndex, point, index) => {
      const currentDiff = Math.abs(point.lambda - currentLambda)
      const bestDiff = Math.abs(generated[bestIndex].lambda - currentLambda)
      return currentDiff < bestDiff ? index : bestIndex
    }, 0)

    return generated.map((point, index) => ({
      ...point,
      isCurrent: index === nearestCurrentIndex,
    }))
  }, [mu, c, currentLambda])

  const stablePoints = points.filter((point) => point.wqMinutes !== null)
  const maxWq = Math.max(...stablePoints.map((point) => point.wqMinutes ?? 0), 1)
  const criticalLambda = c * mu
  const currentMetrics = calculateMetrics({ lambda: currentLambda, mu, c })
  const currentCollapsed = !currentMetrics.stable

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
        que aumentan las llegadas por hora. La barra resaltada representa el escenario actual.
      </p>

      <div className="mt-5 rounded-2xl border border-white/10 bg-slate-950/70 p-4">
        <div className="mb-3 flex items-center justify-between text-[11px] uppercase tracking-[0.2em] text-slate-500">
          <span>Tiempo de espera en cola</span>
          <span>Minutos</span>
        </div>

        <div className="flex h-44 items-end gap-2">
          {points.map((point, i) => {
            const label = point.lambda.toFixed(1)
            const valueLabel = point.isUnstable ? '∞' : `${point.wqMinutes?.toFixed(1)}m`
            const heightPct = point.isUnstable
              ? 100
              : Math.max(
                  18,
                  18 +
                    (Math.log10(1 + (point.wqMinutes ?? 0)) /
                      Math.log10(1 + maxWq)) *
                      72,
                )
            const barColor = currentCollapsed && point.isUnstable
              ? 'bg-rose-500/70 border border-rose-500/50 shadow-[0_0_18px_rgba(255,56,99,0.20)]'
              : point.isCurrent
                ? 'bg-amber-400 shadow-[0_0_18px_rgba(251,191,36,0.18)]'
                : 'bg-slate-600/80'
            const barWrapperColor = currentCollapsed && point.isUnstable
              ? 'border-rose-500/30'
              : point.isCurrent
                ? 'border-amber-400/20'
                : 'border-white/10'

            return (
              <div
                key={i}
                className="flex h-full flex-1 flex-col items-center justify-end gap-2"
                title={`λ≈${label}/h`}
              >
                <div className="text-[10px] text-slate-200">{valueLabel}</div>
                <div className={`relative flex h-full w-full items-end rounded-2xl border ${barWrapperColor} bg-slate-900 p-1`}>
                  <div
                    className={`w-full rounded-2xl transition-all duration-300 ${barColor}`}
                    style={{ height: `${heightPct}%` }}
                  />
                </div>
                <div className="text-[10px] text-slate-400">{label}</div>
              </div>
            )
          })}
        </div>
      </div>

      <div className="mt-3 text-xs text-slate-500">
        Las barras rosas indican puntos donde el sistema no es estable (ρ ≥ 1). La barra amarilla es el escenario actual.
      </div>
    </div>
  )
}
