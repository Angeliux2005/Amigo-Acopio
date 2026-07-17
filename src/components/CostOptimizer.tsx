import { useMemo, useState } from 'react'
import { calculateCostTable, findOptimalC } from '../lib/queueing'

interface CostOptimizerProps {
  lambda: number
  mu: number
}

export function CostOptimizer({ lambda, mu }: CostOptimizerProps) {
  const [c1, setC1] = useState(80) // costo por puesto de entrega por hora (personal + logística)
  const [c2, setC2] = useState(15) // costo social/operativo de una familia esperando, por hora

  const rows = useMemo(
    () => calculateCostTable({ lambda, mu, c1, c2, maxServers: 10 }),
    [lambda, mu, c1, c2],
  )
  const optimal = findOptimalC(rows)

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-base font-semibold text-slate-800">Optimizador de recursos (costos)</h2>
      <p className="mt-1 text-sm text-slate-500">
        Balancea el costo de habilitar más puestos de entrega contra el costo de que las
        familias esperen. Valores ilustrativos (data dummy), ajustables.
      </p>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="block text-sm">
          <span className="font-medium text-slate-700">C1 — Costo por puesto activo ($/h)</span>
          <input
            type="number"
            min={0}
            step={1}
            value={c1}
            onChange={(e) => setC1(Number(e.target.value))}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-800 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          />
        </label>
        <label className="block text-sm">
          <span className="font-medium text-slate-700">C2 — Costo de espera por familia ($/h)</span>
          <input
            type="number"
            min={0}
            step={1}
            value={c2}
            onChange={(e) => setC2(Number(e.target.value))}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-800 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          />
        </label>
      </div>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[420px] text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-slate-500">
              <th className="py-2 pr-3 font-medium">Puestos (c)</th>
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
                className={`border-b border-slate-100 ${
                  optimal?.c === row.c ? 'bg-emerald-50 font-semibold text-emerald-800' : 'text-slate-600'
                }`}
              >
                <td className="py-1.5 pr-3">{row.c}</td>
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
        <p className="mt-4 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">
          Configuración óptima: <strong>{optimal.c} puestos</strong>, con un costo total
          esperado de <strong>${optimal.etc.toFixed(2)}/hora</strong>.
        </p>
      )}
    </div>
  )
}
