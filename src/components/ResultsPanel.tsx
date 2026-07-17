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
      <div className="rounded-xl border border-red-200 bg-red-50 p-5">
        <h2 className="text-base font-semibold text-red-700">El sistema colapsa</h2>
        <p className="mt-1 text-sm text-red-600">
          Con {currentC} puesto(s) activo(s), las llegadas superan la capacidad de atención
          (ρ ≥ 1). La cola crecería sin límite: familias esperando indefinidamente. Se necesitan
          al menos <strong>{recommendedC}</strong> puesto(s) para estabilizar el sistema con un
          margen de seguridad.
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
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-slate-800">Resultados del sistema</h2>
        <span
          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
            metrics.rho < 0.7
              ? 'bg-emerald-100 text-emerald-700'
              : metrics.rho < 0.85
                ? 'bg-amber-100 text-amber-700'
                : 'bg-red-100 text-red-700'
          }`}
        >
          Utilización ρ = {(metrics.rho * 100).toFixed(0)}%
        </span>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        {cards.map((card) => (
          <div key={card.sub} className="rounded-lg bg-slate-50 p-3">
            <p className="text-xs text-slate-500">{card.label}</p>
            <p className="mt-1 text-xl font-semibold text-slate-800">{card.value}</p>
            <p className="text-xs text-slate-400">{card.sub}</p>
          </div>
        ))}
      </div>

      {currentC < recommendedC && (
        <p className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-700">
          El sistema es estable, pero está cerca de saturarse. Se recomienda escalar a{' '}
          <strong>{recommendedC}</strong> puesto(s) para mantener la espera en un rango seguro
          ante fluctuaciones de demanda.
        </p>
      )}
    </div>
  )
}
