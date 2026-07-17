import { useRef, useState } from 'react'
import type { QueueInputs } from '../lib/queueing'
import type { Scenario } from '../lib/db'
import { calculateMetrics } from '../lib/queueing'
import { exportScenarios, importScenarios } from '../lib/db'

interface ScenarioManagerProps {
  scenarios: Scenario[]
  loading: boolean
  error: string | null
  currentInputs: QueueInputs
  currentCosts: { c1: number; c2: number }
  onSave: (name: string, notes: string) => Promise<void>
  onLoad: (scenario: Scenario) => void
  onDelete: (id: number) => Promise<void>
  onImported: () => Promise<void>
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
  onImported,
}: ScenarioManagerProps) {
  const [name, setName] = useState('')
  const [notes, setNotes] = useState('')
  const [saving, setSaving] = useState(false)
  const [compareIds, setCompareIds] = useState<number[]>([])
  const [importMsg, setImportMsg] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleExport = () => {
    const json = exportScenarios(scenarios)
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'acopio-amigo-escenarios.json'
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleImportFile = async (file: File) => {
    const text = await file.text()
    try {
      const count = await importScenarios(text)
      setImportMsg(`Se importaron ${count} escenario(s).`)
      await onImported()
    } catch {
      setImportMsg('No se pudo leer el archivo. Verifica que sea un JSON exportado desde aquí.')
    }
  }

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
    <div className="rounded-2xl border border-slate-200/70 bg-white/80 p-5 shadow-sm backdrop-blur">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-800">Escenarios guardados</h2>
          <p className="mt-0.5 text-sm text-slate-500">
            Persistidos en una base de datos SQLite embebida en tu navegador (WebAssembly).
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-600">
            SQLite · local
          </span>
          <button
            type="button"
            onClick={handleExport}
            disabled={scenarios.length === 0}
            className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:border-indigo-300 hover:text-indigo-600 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Exportar JSON
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:border-indigo-300 hover:text-indigo-600"
          >
            Importar JSON
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) handleImportFile(file)
              e.target.value = ''
            }}
          />
        </div>
      </div>
      {importMsg && <p className="mt-2 text-xs text-indigo-600">{importMsg}</p>}

      <div className="mt-4 grid grid-cols-1 gap-3 rounded-xl bg-slate-50 p-4 sm:grid-cols-[1fr_1fr_auto]">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Nombre del escenario (ej. Centro Norte - pico crítico)"
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
        />
        <input
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Notas (opcional)"
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
        />
        <button
          type="button"
          onClick={handleSave}
          disabled={!name.trim() || saving}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          {saving ? 'Guardando…' : 'Guardar actual'}
        </button>
      </div>
      <p className="mt-1.5 text-xs text-slate-400">
        Guarda λ={currentInputs.lambda}, μ={currentInputs.mu}, c={currentInputs.c}, C1=$
        {currentCosts.c1}, C2=${currentCosts.c2} tal como están configurados ahora.
      </p>

      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

      {loading ? (
        <p className="mt-4 text-sm text-slate-400">Cargando escenarios…</p>
      ) : scenarios.length === 0 ? (
        <p className="mt-4 text-sm text-slate-400">
          Aún no hay escenarios guardados. Guarda el actual para empezar a comparar.
        </p>
      ) : (
        <div className="mt-4 divide-y divide-slate-100">
          {scenarios.map((scenario) => {
            const metrics = calculateMetrics({ lambda: scenario.lambda, mu: scenario.mu, c: scenario.c })
            return (
              <div key={scenario.id} className="flex items-center justify-between gap-3 py-3">
                <label className="flex items-center gap-2 text-xs text-slate-400">
                  <input
                    type="checkbox"
                    checked={compareIds.includes(scenario.id)}
                    onChange={() => toggleCompare(scenario.id)}
                    className="h-4 w-4 rounded accent-indigo-600"
                  />
                </label>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-slate-800">{scenario.name}</p>
                  <p className="truncate text-xs text-slate-400">
                    λ={scenario.lambda} · μ={scenario.mu} · c={scenario.c} ·{' '}
                    {metrics.stable ? `ρ=${(metrics.rho * 100).toFixed(0)}%` : 'inestable'}
                    {scenario.notes ? ` · ${scenario.notes}` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onLoad(scenario)}
                  className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:border-indigo-300 hover:text-indigo-600"
                >
                  Cargar
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(scenario.id)}
                  className="rounded-lg border border-transparent px-2.5 py-1.5 text-xs font-medium text-red-500 transition hover:bg-red-50"
                >
                  Eliminar
                </button>
              </div>
            )
          })}
        </div>
      )}

      {compared.length > 1 && (
        <div className="mt-5 overflow-x-auto rounded-xl border border-indigo-100 bg-indigo-50/50 p-4">
          <p className="mb-3 text-sm font-semibold text-indigo-800">
            Comparando {compared.length} escenarios
          </p>
          <table className="w-full min-w-[420px] text-left text-sm">
            <thead>
              <tr className="text-slate-500">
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
                  <tr key={s.id} className="border-t border-indigo-100">
                    <td className="py-1.5 pr-3 font-medium text-slate-700">{s.name}</td>
                    <td className="py-1.5 pr-3">{m.stable ? `${(m.rho * 100).toFixed(0)}%` : '—'}</td>
                    <td className="py-1.5 pr-3">{m.stable ? m.ls.toFixed(2) : '—'}</td>
                    <td className="py-1.5 pr-3">{m.stable ? (m.wq * 60).toFixed(1) : '—'}</td>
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
