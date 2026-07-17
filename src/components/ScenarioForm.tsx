import type { QueueInputs } from '../lib/queueing'

const PRESETS: { label: string; multiplier: number; hint: string }[] = [
  { label: 'Flujo normal', multiplier: 1, hint: 'Días de operación estable' },
  { label: 'Réplica sísmica', multiplier: 1.5, hint: 'Aumento tras una réplica' },
  { label: 'Pico crítico', multiplier: 2.5, hint: 'Primeras 48h post-desastre' },
]

interface ScenarioFormProps {
  baseLambda: number
  inputs: QueueInputs
  onChange: (inputs: QueueInputs) => void
  onBaseLambdaChange: (value: number) => void
}

export function ScenarioForm({ baseLambda, inputs, onChange, onBaseLambdaChange }: ScenarioFormProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-base font-semibold text-slate-800">Datos del centro de acopio</h2>
      <p className="mt-1 text-sm text-slate-500">
        Ajusta las tasas de llegada y servicio. Los valores por defecto son datos simulados
        (dummy) inspirados en un centro de acopio mediano.
      </p>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="block text-sm">
          <span className="font-medium text-slate-700">
            λ — Llegadas de familias/camiones por hora
          </span>
          <input
            type="number"
            min={0.1}
            step={0.1}
            value={baseLambda}
            onChange={(e) => onBaseLambdaChange(Number(e.target.value))}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-800 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          />
        </label>

        <label className="block text-sm">
          <span className="font-medium text-slate-700">μ — Familias atendidas por hora, por puesto</span>
          <input
            type="number"
            min={0.1}
            step={0.1}
            value={inputs.mu}
            onChange={(e) => onChange({ ...inputs, mu: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-800 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          />
        </label>

        <label className="block text-sm sm:col-span-2">
          <span className="font-medium text-slate-700">c — Puestos de entrega activos (servidores)</span>
          <input
            type="range"
            min={1}
            max={10}
            step={1}
            value={inputs.c}
            onChange={(e) => onChange({ ...inputs, c: Number(e.target.value) })}
            className="mt-2 w-full accent-emerald-600"
          />
          <span className="text-sm text-slate-600">{inputs.c} puesto(s)</span>
        </label>
      </div>

      <div className="mt-5">
        <span className="text-sm font-medium text-slate-700">Escenario de demanda</span>
        <div className="mt-2 flex flex-wrap gap-2">
          {PRESETS.map((preset) => {
            const presetLambda = Number((baseLambda * preset.multiplier).toFixed(1))
            const active = inputs.lambda === presetLambda
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => onChange({ ...inputs, lambda: presetLambda })}
                className={`rounded-lg border px-3 py-2 text-left text-sm transition ${
                  active
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-emerald-300'
                }`}
                title={preset.hint}
              >
                <span className="block font-medium">{preset.label}</span>
                <span className="block text-xs text-slate-400">{presetLambda} llegadas/h</span>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
