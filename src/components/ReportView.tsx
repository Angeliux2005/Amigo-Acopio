import { calculateCostTable, findOptimalC, type QueueInputs, type QueueMetrics } from '../lib/queueing'

interface ReportViewProps {
  scenarioName: string
  inputs: QueueInputs
  metrics: QueueMetrics
  recommendedC: number
  c1: number
  c2: number
}

function formatHours(hours: number): string {
  if (!Number.isFinite(hours)) return '—'
  const minutes = hours * 60
  return minutes < 60 ? `${minutes.toFixed(1)} min` : `${hours.toFixed(2)} h`
}

export function ReportView({ scenarioName, inputs, metrics, recommendedC, c1, c2 }: ReportViewProps) {
  const costRows = calculateCostTable({ lambda: inputs.lambda, mu: inputs.mu, c1, c2, maxServers: 8 })
  const optimal = findOptimalC(costRows)
  const generatedAt = new Date().toLocaleString('es-VE', { dateStyle: 'long', timeStyle: 'short' })

  return (
    <div className="mx-auto max-w-3xl px-5 py-8">
      <div className="no-print mb-6 flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.04] p-4">
        <p className="text-sm text-slate-300">
          Vista de reporte lista para imprimir o exportar como PDF (Ctrl+P / Cmd+P).
        </p>
        <button
          type="button"
          onClick={() => window.print()}
          className="rounded-lg bg-amber-400 px-4 py-2 text-sm font-semibold text-slate-900 transition hover:bg-amber-300"
        >
          Imprimir / Exportar PDF
        </button>
      </div>

      <div className="rounded-2xl border border-white/10 bg-white p-8 text-slate-900 shadow-xl print:border-0 print:shadow-none">
        <div className="flex items-start justify-between border-b border-slate-200 pb-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-amber-600">
              Acopio Amigo · Reporte de escenario
            </p>
            <h1 className="mt-1 text-2xl font-bold text-slate-900">{scenarioName}</h1>
          </div>
          <p className="text-right text-xs text-slate-400">Generado: {generatedAt}</p>
        </div>

        <section className="mt-6">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
            Parámetros del escenario
          </h2>
          <div className="mt-2 grid grid-cols-3 gap-4 text-sm">
            <div>
              <p className="text-slate-400">λ (llegadas/h)</p>
              <p className="text-lg font-semibold text-slate-900">{inputs.lambda}</p>
            </div>
            <div>
              <p className="text-slate-400">μ (servicio/h por puesto)</p>
              <p className="text-lg font-semibold text-slate-900">{inputs.mu}</p>
            </div>
            <div>
              <p className="text-slate-400">c (puestos activos)</p>
              <p className="text-lg font-semibold text-slate-900">{inputs.c}</p>
            </div>
          </div>
          <p className="mt-2 text-xs text-slate-400">
            Modelo: M/M/{inputs.c} : FIFO/∞/∞ — Notación de Kendall
          </p>
        </section>

        <section className="mt-6">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
            Resultados de rendimiento
          </h2>
          {metrics.stable ? (
            <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-5">
              {[
                { label: 'Utilización (ρ)', value: `${(metrics.rho * 100).toFixed(0)}%` },
                { label: 'Ls', value: metrics.ls.toFixed(2) },
                { label: 'Lq', value: metrics.lq.toFixed(2) },
                { label: 'Ws', value: formatHours(metrics.ws) },
                { label: 'Wq', value: formatHours(metrics.wq) },
              ].map((item) => (
                <div key={item.label} className="rounded-lg bg-slate-50 p-3">
                  <p className="text-xs text-slate-500">{item.label}</p>
                  <p className="mt-1 text-lg font-bold text-slate-900">{item.value}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-2 rounded-lg bg-red-50 p-3 text-sm text-red-700">
              Sistema inestable (ρ ≥ 1). Se recomienda escalar a al menos {recommendedC} puesto(s).
            </p>
          )}
        </section>

        <section className="mt-6">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
            Optimización de costos (C1=${c1}/h, C2=${c2}/h)
          </h2>
          <table className="mt-2 w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-1.5 pr-3 font-medium">c</th>
                <th className="py-1.5 pr-3 font-medium">Ls</th>
                <th className="py-1.5 pr-3 font-medium">Costo total ($/h)</th>
              </tr>
            </thead>
            <tbody>
              {costRows.map((row) => (
                <tr
                  key={row.c}
                  className={`border-b border-slate-100 ${
                    optimal?.c === row.c ? 'bg-amber-50 font-semibold text-amber-800' : 'text-slate-700'
                  }`}
                >
                  <td className="py-1 pr-3">{row.c}</td>
                  <td className="py-1 pr-3">{row.stable ? row.ls.toFixed(2) : '—'}</td>
                  <td className="py-1 pr-3">{row.stable ? `$${row.etc.toFixed(2)}` : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {optimal && (
            <p className="mt-2 text-sm text-slate-600">
              Configuración recomendada: <strong>{optimal.c} puestos de entrega</strong>.
            </p>
          )}
        </section>

        <section className="mt-6 border-t border-slate-200 pt-4">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
            Recomendación operativa
          </h2>
          <p className="mt-2 text-sm text-slate-700">
            {metrics.stable
              ? `Con la configuración actual (${inputs.c} puesto(s)), el sistema opera de forma estable. Se recomienda mantener al menos ${recommendedC} puesto(s) activo(s) para absorber fluctuaciones de demanda sin superar un 85% de utilización.`
              : `La configuración actual (${inputs.c} puesto(s)) no es sostenible: la demanda supera la capacidad de atención. Se recomienda escalar de inmediato a ${recommendedC} puesto(s) de entrega.`}
          </p>
        </section>

        <footer className="mt-8 border-t border-slate-200 pt-4 text-xs text-slate-400">
          Reporte generado por Acopio Amigo — Proyecto académico, Investigación de Operaciones II
          (UNET). Datos simulados con fines educativos.
        </footer>
      </div>
    </div>
  )
}
