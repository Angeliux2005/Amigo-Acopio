import { useState } from 'react'
import type { QueueInputs } from '../lib/queueing'
import type { Scenario } from '../lib/db'
import { calculateMetrics } from '../lib/queueing'

interface ScenarioManagerProps {
  scenarios: Scenario[]
  loading: boolean
  error: string | null
  currentInputs: QueueInputs
  currentCosts: { c1: number; c2: number }
  onSave: (name: string, notes: string) => Promise<void>
  onLoad: (scenario: Scenario) => void
  onDelete: (id: number) => Promise<void>
}

export function ScenarioManager({
  scenarios,
  loading,
  error,
  currentInputs,
  currentCosts,
  onSave,
  onLoad,
  onDelete,
}: ScenarioManagerProps) {
  const [name, setName] = useState('')
  const [notes, setNotes] = useState('')
  const [saving, setSaving] = useState(false)
  const [compareIds, setCompareIds] = useState<number[]>([])

  const handleSave = async () => {
    if (!name.trim()) return
    setSaving(true)
    try {
      await onSave(name.trim(), notes.trim())
      setName('')
      setNotes('')
    } finally {
      setSaving(false)
    }
  }

  const toggleCompare = (id: number) => {
    setCompareIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : prev.length < 3 ? [...prev, id] : prev,
    )
  }

  const compared = scenarios.filter((s) => compareIds.includes(s.id))

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 shadow-xl shadow-black/20">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-md bg-amber-400/15 text-xs font-bold text-amber-400">
            5
          </span>
          <div>
            <h2 className="text-base font-semibold text-white">Escenarios guardados</h2>
            <p className="mt-0.5 text-sm text-slate-400">
              Persistidos en una base de datos SQLite embebida en tu navegador (WebAssembly).
            </p>
          </div>
        </div>
        <span className="rounded-full bg-cyan-400/10 px-2.5 py-1 text-xs font-semibold text-cyan-300">
          SQLite · local
        </span>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 rounded-xl border border-white/5 bg-black/20 p-4 sm:grid-cols-[1fr_1fr_auto]">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Nombre del escenario (ej. Centro Norte - pico crítico)"
          className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-100 placeholder-slate-500 focus:border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-400"
        />
        <input
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Notas (opcional)"
          className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-100 placeholder-slate-500 focus:border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-400"
        />
        <button
          type="button"
          onClick={handleSave}
          disabled={!name.trim() || saving}
          className="rounded-lg bg-amber-400 px-4 py-2 text-sm font-semibold text-slate-900 shadow-sm transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-slate-500"
        >
          {saving ? 'Guardando…' : 'Guardar actual'}
        </button>
      </div>
      <p className="mt-1.5 text-xs text-slate-500">
        Guarda λ={currentInputs.lambda}, μ={currentInputs.mu}, c={currentInputs.c}, C1=$
        {currentCosts.c1}, C2=${currentCosts.c2} tal como están configurados ahora.
      </p>

      {error && <p className="mt-3 text-sm text-red-400">{error}</p>}

      {loading ? (
        <p className="mt-4 text-sm text-slate-500">Cargando escenarios…</p>
      ) : scenarios.length === 0 ? (
        <p className="mt-4 text-sm text-slate-500">
          Aún no hay escenarios guardados. Guarda el actual para empezar a comparar.
        </p>
      ) : (
        <div className="mt-4 divide-y divide-white/5">
          {scenarios.map((scenario) => {
            const metrics = calculateMetrics({ lambda: scenario.lambda, mu: scenario.mu, c: scenario.c })
            return (
              <div key={scenario.id} className="flex items-center justify-between gap-3 py-3">
                <label className="flex items-center gap-2 text-xs text-slate-400">
                  <input
                    type="checkbox"
                    checked={compareIds.includes(scenario.id)}
                    onChange={() => toggleCompare(scenario.id)}
                    className="h-4 w-4 rounded accent-amber-400"
                  />
                </label>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-slate-100">{scenario.name}</p>
                  <p className="truncate text-xs text-slate-500">
                    λ={scenario.lambda} · μ={scenario.mu} · c={scenario.c} ·{' '}
                    {metrics.stable ? `ρ=${(metrics.rho * 100).toFixed(0)}%` : 'inestable'}
                    {scenario.notes ? ` · ${scenario.notes}` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onLoad(scenario)}
                  className="rounded-lg border border-white/10 px-2.5 py-1.5 text-xs font-medium text-slate-300 transition hover:border-amber-400/40 hover:text-amber-300"
                >
                  Cargar
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(scenario.id)}
                  className="rounded-lg border border-transparent px-2.5 py-1.5 text-xs font-medium text-red-400 transition hover:bg-red-500/10"
                >
                  Eliminar
                </button>
              </div>
            )
          })}
        </div>
      )}

      {compared.length > 1 && (
        <div className="mt-5 overflow-x-auto rounded-xl border border-cyan-400/20 bg-cyan-400/[0.04] p-4">
          <p className="mb-3 text-sm font-semibold text-cyan-200">
            Comparando {compared.length} escenarios
          </p>
          <table className="w-full min-w-[420px] text-left text-sm">
            <thead>
              <tr className="text-slate-400">
                <th className="py-1 pr-3 font-medium">Escenario</th>
                <th className="py-1 pr-3 font-medium">ρ</th>
                <th className="py-1 pr-3 font-medium">Ls</th>
                <th className="py-1 pr-3 font-medium">Wq (min)</th>
              </tr>
            </thead>
            <tbody>
              {compared.map((s) => {
                const m = calculateMetrics({ lambda: s.lambda, mu: s.mu, c: s.c })
                return (
                  <tr key={s.id} className="border-t border-cyan-400/10">
                    <td className="py-1.5 pr-3 font-medium text-slate-100">{s.name}</td>
                    <td className="py-1.5 pr-3 text-slate-300">{m.stable ? `${(m.rho * 100).toFixed(0)}%` : '—'}</td>
                    <td className="py-1.5 pr-3 text-slate-300">{m.stable ? m.ls.toFixed(2) : '—'}</td>
                    <td className="py-1.5 pr-3 text-slate-300">{m.stable ? (m.wq * 60).toFixed(1) : '—'}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
