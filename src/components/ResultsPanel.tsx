import type { QueueMetrics } from '../lib/queueing'

interface ResultsPanelProps {
  metrics: QueueMetrics
  recommendedC: number
  currentC: number
}

function formatHours(hours: number): string {
  if (!Number.isFinite(hours)) return '—'
  const minutes = hours * 60
  return minutes < 60 ? `${minutes.toFixed(1)} min` : `${hours.toFixed(2)} h`
}

export function ResultsPanel({ metrics, recommendedC, currentC }: ResultsPanelProps) {
  if (!metrics.stable) {
    return (
      <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-5 shadow-xl shadow-black/20">
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-md bg-red-500/20 text-xs font-bold text-red-400">
            2
          </span>
          <h2 className="text-base font-semibold text-red-300">El sistema colapsa</h2>
        </div>
        <p className="mt-2 text-sm text-red-200/80">
          Con {currentC} puesto(s) activo(s), las llegadas superan la capacidad de atención
          (ρ ≥ 1). La cola crecería sin límite: familias esperando indefinidamente. Se necesitan
          al menos <strong className="text-red-100">{recommendedC}</strong> puesto(s) para
          estabilizar el sistema con un margen de seguridad.
        </p>
      </div>
    )
  }

  const cards = [
    { label: 'Familias en el sistema', value: metrics.ls.toFixed(2), sub: 'Ls' },
    { label: 'Familias esperando en cola', value: metrics.lq.toFixed(2), sub: 'Lq' },
    { label: 'Tiempo total en el sistema', value: formatHours(metrics.ws), sub: 'Ws' },
    { label: 'Tiempo de espera en cola', value: formatHours(metrics.wq), sub: 'Wq' },
  ]

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 shadow-xl shadow-black/20">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-md bg-amber-400/15 text-xs font-bold text-amber-400">
            2
          </span>
          <h2 className="text-base font-semibold text-white">Resultados del sistema</h2>
        </div>
        <span
          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
            metrics.rho < 0.7
              ? 'bg-emerald-400/15 text-emerald-300'
              : metrics.rho < 0.85
                ? 'bg-amber-400/15 text-amber-300'
                : 'bg-red-400/15 text-red-300'
          }`}
        >
          ρ = {(metrics.rho * 100).toFixed(0)}%
        </span>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        {cards.map((card) => (
          <div key={card.sub} className="rounded-xl border border-white/5 bg-black/20 p-3">
            <p className="text-xs text-slate-400">{card.label}</p>
            <p className="mt-1 text-2xl font-bold text-white">{card.value}</p>
            <p className="text-xs text-slate-500">{card.sub}</p>
          </div>
        ))}
      </div>

      {metrics.pBlock && metrics.pBlock > 0 && (
        <p className="mt-4 rounded-lg border border-red-400/20 bg-red-400/10 p-3 text-sm text-red-200">
          Probabilidad de bloqueo (centro lleno): <strong>{(metrics.pBlock * 100).toFixed(2)}%</strong>
        </p>
      )}

      {currentC < recommendedC && (
        <p className="mt-4 rounded-lg border border-amber-400/20 bg-amber-400/10 p-3 text-sm text-amber-200">
          El sistema es estable, pero está cerca de saturarse. Se recomienda escalar a{' '}
          <strong>{recommendedC}</strong> puesto(s) para mantener la espera en un rango seguro
          ante fluctuaciones de demanda.
        </p>
      )}
    </div>
  )
}
