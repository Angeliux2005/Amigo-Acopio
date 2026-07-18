import { useState } from 'react'
import type { QueueInputs } from '../lib/queueing'
import type { DemandPreset } from '../lib/db'
import { NumberField } from './NumberField'

interface ScenarioFormProps {
  baseLambda: number
  inputs: QueueInputs
  onChange: (inputs: QueueInputs) => void
  onBaseLambdaChange: (value: number) => void
  presets: DemandPreset[]
  presetsLoading: boolean
  onAddPreset: (label: string, multiplier: number) => Promise<void>
  onRemovePreset: (id: number) => Promise<void>
}

export function ScenarioForm({
  baseLambda,
  inputs,
  onChange,
  onBaseLambdaChange,
  presets,
  presetsLoading,
  onAddPreset,
  onRemovePreset,
}: ScenarioFormProps) {
  const [newLabel, setNewLabel] = useState('')
  const [newMultiplier, setNewMultiplier] = useState('1')
  const [adding, setAdding] = useState(false)

  const handleAdd = async () => {
    const multiplier = Number(newMultiplier)
    if (!newLabel.trim() || !Number.isFinite(multiplier) || multiplier <= 0) return
    setAdding(true)
    try {
      await onAddPreset(newLabel.trim(), multiplier)
      setNewLabel('')
      setNewMultiplier('1')
    } finally {
      setAdding(false)
    }
  }

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 shadow-xl shadow-black/20">
      <div className="flex items-center gap-2">
        <span className="flex h-6 w-6 items-center justify-center rounded-md bg-amber-400/15 text-xs font-bold text-amber-400">
          1
        </span>
        <h2 className="text-base font-semibold text-white">Datos del centro de acopio</h2>
      </div>
      <p className="mt-1 text-sm text-slate-400">
        Ajusta las tasas de llegada y servicio. Los valores por defecto son datos simulados
        (dummy) inspirados en un centro de acopio mediano.
      </p>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <NumberField
          label="λ — Llegadas de familias/camiones por hora"
          value={baseLambda}
          min={0.1}
          onChange={onBaseLambdaChange}
        />
        <NumberField
          label="μ — Familias atendidas por hora, por puesto"
          value={inputs.mu}
          min={0.1}
          onChange={(mu) => onChange({ ...inputs, mu })}
        />

        <NumberField
          label="K — Capacidad total del centro (0 = infinito)"
          value={inputs.K ?? 0}
          min={0}
          step={1}
          onChange={(K) => onChange({ ...inputs, K: K > 0 ? Math.floor(K) : undefined })}
        />

        <label className="block text-sm sm:col-span-2">
          <span className="font-medium text-slate-200">c — Puestos de entrega activos (servidores)</span>
          <input
            type="range"
            min={1}
            max={10}
            step={1}
            value={inputs.c}
            onChange={(e) => onChange({ ...inputs, c: Number(e.target.value) })}
            className="mt-2 w-full accent-amber-400"
          />
          <span className="text-sm text-slate-300">{inputs.c} puesto(s)</span>
        </label>
      </div>

      <div className="mt-5">
        <span className="text-sm font-medium text-slate-200">Escenarios de demanda</span>
        <p className="mt-0.5 text-xs text-slate-500">
          Guardados en la base de datos SQLite. Puedes agregar o eliminar los tuyos.
        </p>

        {presetsLoading ? (
          <p className="mt-2 text-sm text-slate-500">Cargando…</p>
        ) : (
          <div className="mt-2 flex flex-wrap gap-2">
            {presets.map((preset) => {
              const presetLambda = Number((baseLambda * preset.multiplier).toFixed(1))
              const active = inputs.lambda === presetLambda
              return (
                <div
                  key={preset.id}
                  className={`group relative rounded-lg border px-3 py-2 text-left text-sm transition ${
                    active
                      ? 'border-amber-400 bg-amber-400/10 text-amber-300'
                      : 'border-white/10 bg-white/[0.02] text-slate-300 hover:border-amber-400/40'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onChange({ ...inputs, lambda: presetLambda })}
                    className="pr-4 text-left"
                  >
                    <span className="block font-medium">{preset.label}</span>
                    <span className="block text-xs text-slate-500">
                      ×{preset.multiplier} = {presetLambda} llegadas/h
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemovePreset(preset.id)}
                    aria-label={`Eliminar ${preset.label}`}
                    className="absolute right-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full text-slate-500 opacity-0 transition hover:bg-red-500/20 hover:text-red-300 group-hover:opacity-100"
                  >
                    ×
                  </button>
                </div>
              )
            })}
          </div>
        )}

        <div className="mt-3 grid grid-cols-1 gap-2 rounded-xl border border-white/5 bg-black/20 p-3 sm:grid-cols-[1fr_auto_auto]">
          <input
            value={newLabel}
            onChange={(e) => setNewLabel(e.target.value)}
            placeholder="Nombre del escenario (ej. Colapso de vía)"
            className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-100 placeholder-slate-500 focus:border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-400"
          />
          <input
            value={newMultiplier}
            onChange={(e) => setNewMultiplier(e.target.value)}
            placeholder="Multiplicador"
            inputMode="decimal"
            className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-100 placeholder-slate-500 focus:border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-400 sm:w-28"
          />
          <button
            type="button"
            onClick={handleAdd}
            disabled={adding || !newLabel.trim()}
            className="rounded-lg border border-amber-400/40 px-3 py-2 text-sm font-medium text-amber-300 transition hover:bg-amber-400/10 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Agregar escenario
          </button>
        </div>
      </div>
    </div>
  )
}
