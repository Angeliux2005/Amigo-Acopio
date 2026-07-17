import { useMemo } from 'react'
import { calculateCostTable, findOptimalC } from '../lib/queueing'
import { NumberField } from './NumberField'

interface CostOptimizerProps {
  lambda: number
  mu: number
  c1: number
  c2: number
  onC1Change: (value: number) => void
  onC2Change: (value: number) => void
}

export function CostOptimizer({ lambda, mu, c1, c2, onC1Change, onC2Change }: CostOptimizerProps) {
  const rows = useMemo(
    () => calculateCostTable({ lambda, mu, c1, c2, maxServers: 10 }),
    [lambda, mu, c1, c2],
  )
  const optimal = findOptimalC(rows)

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 shadow-xl shadow-black/20">
      <div className="flex items-center gap-2">
        <span className="flex h-6 w-6 items-center justify-center rounded-md bg-amber-400/15 text-xs font-bold text-amber-400">
          4
        </span>
        <h2 className="text-base font-semibold text-white">Optimizador de recursos (costos)</h2>
      </div>
      <p className="mt-1 text-sm text-slate-400">
        Balancea el costo de habilitar más puestos de entrega contra el costo de que las
        familias esperen. Valores ilustrativos (data dummy), ajustables.
      </p>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <NumberField label="C1 — Costo por puesto activo ($/h)" value={c1} min={0} step={1} onChange={onC1Change} />
        <NumberField label="C2 — Costo de espera por familia ($/h)" value={c2} min={0} step={1} onChange={onC2Change} />
      </div>

      <div className="mt-4 overflow-x-auto rounded-xl border border-white/5">
        <table className="w-full min-w-[420px] text-left text-sm">
          <thead>
            <tr className="border-b border-white/10 bg-white/[0.03] text-slate-400">
              <th className="py-2 pl-3 pr-3 font-medium">Puestos (c)</th>
              <th className="py-2 pr-3 font-medium">Ls</th>
              <th className="py-2 pr-3 font-medium">Costo operación</th>
              <th className="py-2 pr-3 font-medium">Costo espera</th>
              <th className="py-2 pr-3 font-medium">Costo total</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                key={row.c}
                className={`border-b border-white/5 last:border-0 ${
                  optimal?.c === row.c ? 'bg-amber-400/10 font-semibold text-amber-200' : 'text-slate-300'
                }`}
              >
                <td className="py-1.5 pl-3 pr-3">{row.c}</td>
                <td className="py-1.5 pr-3">{row.stable ? row.ls.toFixed(2) : '—'}</td>
                <td className="py-1.5 pr-3">${row.eoc.toFixed(2)}</td>
                <td className="py-1.5 pr-3">{row.stable ? `$${row.ewc.toFixed(2)}` : '—'}</td>
                <td className="py-1.5 pr-3">{row.stable ? `$${row.etc.toFixed(2)}` : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {optimal && (
        <p className="mt-4 rounded-lg border border-emerald-400/20 bg-emerald-400/10 p-3 text-sm text-emerald-200">
          Configuración óptima: <strong>{optimal.c} puestos</strong>, con un costo total
          esperado de <strong>${optimal.etc.toFixed(2)}/hora</strong>.
        </p>
      )}
    </div>
  )
}
