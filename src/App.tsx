import { useMemo, useState } from 'react'
import { calculateMetrics, recommendServers, type QueueInputs } from './lib/queueing'
import { scenarioToQueueInputs, type Scenario } from './lib/db'
import { useScenarios } from './hooks/useScenarios'
import { usePresets } from './hooks/usePresets'
import { ScenarioForm } from './components/ScenarioForm'
import { ResultsPanel } from './components/ResultsPanel'
import { SensitivitySimulator } from './components/SensitivitySimulator'
import { CostOptimizer } from './components/CostOptimizer'
import { ScenarioManager } from './components/ScenarioManager'
import { ReportView } from './components/ReportView'
import { ComingSoon } from './components/ComingSoon'

const DEFAULT_LAMBDA = 15

type Tab = 'panel' | 'reporte'

function App() {
  const [tab, setTab] = useState<Tab>('panel')
  const [baseLambda, setBaseLambda] = useState(DEFAULT_LAMBDA)
  const [inputs, setInputs] = useState<QueueInputs>({ lambda: DEFAULT_LAMBDA, mu: 8, c: 2 })
  const [c1, setC1] = useState(80)
  const [c2, setC2] = useState(15)
  const [scenarioName, setScenarioName] = useState('Escenario actual')

  const { scenarios, loading, error, save, remove } = useScenarios()
  const { presets, loading: presetsLoading, add: addPreset, remove: removePreset } = usePresets()

  const metrics = useMemo(() => calculateMetrics(inputs), [inputs])
  const recommendedC = useMemo(
    () => recommendServers(inputs.lambda, inputs.mu),
    [inputs.lambda, inputs.mu],
  )

  const handleLoadScenario = (scenario: Scenario) => {
    const loadedInputs = scenarioToQueueInputs(scenario)
    setInputs(loadedInputs)
    setBaseLambda(loadedInputs.lambda)
    setC1(scenario.c1)
    setC2(scenario.c2)
    setScenarioName(scenario.name)
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="border-b border-white/10 bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-400 text-slate-900 shadow-lg shadow-amber-500/20">
              <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6">
                <path
                  d="M4 12L12 4L20 12M6 10V19H18V10"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-amber-400">
                MVP · Teoría de Colas
              </p>
              <h1 className="text-xl font-bold text-white sm:text-2xl">Acopio Amigo</h1>
            </div>
          </div>

          <nav className="no-print flex gap-1 rounded-lg border border-white/10 bg-white/5 p-1">
            <button
              type="button"
              onClick={() => setTab('panel')}
              className={`rounded-md px-4 py-1.5 text-sm font-medium transition ${
                tab === 'panel' ? 'bg-amber-400 text-slate-900' : 'text-slate-300 hover:text-white'
              }`}
            >
              Panel
            </button>
            <button
              type="button"
              onClick={() => setTab('reporte')}
              className={`rounded-md px-4 py-1.5 text-sm font-medium transition ${
                tab === 'reporte' ? 'bg-amber-400 text-slate-900' : 'text-slate-300 hover:text-white'
              }`}
            >
              Reporte
            </button>
          </nav>
        </div>
      </div>

      {tab === 'panel' ? (
        <main className="mx-auto max-w-6xl space-y-6 px-5 py-8">
          <p className="max-w-3xl text-sm text-slate-400 sm:text-base">
            Estima tiempos de espera en el centro de acopio, identifica cuellos de botella,
            guarda escenarios en una base de datos SQLite local (WebAssembly) y recomienda
            cuántos puestos de entrega habilitar ante distintos niveles de demanda.
          </p>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <ScenarioForm
              baseLambda={baseLambda}
              inputs={inputs}
              onChange={setInputs}
              onBaseLambdaChange={(value) => {
                setBaseLambda(value)
                setInputs((prev) => ({ ...prev, lambda: value }))
              }}
              presets={presets}
              presetsLoading={presetsLoading}
              onAddPreset={(label, multiplier) => addPreset({ label, multiplier })}
              onRemovePreset={removePreset}
            />
            <ResultsPanel metrics={metrics} recommendedC={recommendedC} currentC={inputs.c} />
          </div>

          <SensitivitySimulator mu={inputs.mu} c={inputs.c} currentLambda={inputs.lambda} />

          <CostOptimizer
            lambda={inputs.lambda}
            mu={inputs.mu}
            c1={c1}
            c2={c2}
            onC1Change={setC1}
            onC2Change={setC2}
          />

          <ScenarioManager
            scenarios={scenarios}
            loading={loading}
            error={error}
            currentInputs={inputs}
            currentCosts={{ c1, c2 }}
            onSave={(name, notes) => {
              setScenarioName(name)
              return save({ name, notes, ...inputs, c1, c2 })
            }}
            onLoad={handleLoadScenario}
            onDelete={remove}
          />

          <ComingSoon
            title="Capacidad finita del centro (M/M/c/K)"
            description="Modelar el límite físico de personas que puede recibir el centro de acopio simultáneamente."
          />
        </main>
      ) : (
        <ReportView
          scenarioName={scenarioName}
          inputs={inputs}
          metrics={metrics}
          recommendedC={recommendedC}
          c1={c1}
          c2={c2}
        />
      )}

      <footer className="no-print border-t border-white/10 px-5 py-5 text-center text-xs text-slate-500">
        Proyecto académico — Investigación de Operaciones II (UNET). Datos simulados con fines
        educativos.
      </footer>
    </div>
  )
}

export default App
