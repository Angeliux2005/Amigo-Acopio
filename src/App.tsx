import { useMemo, useState } from 'react'
import { calculateMetrics, recommendServers, type QueueInputs } from './lib/queueing'
import { ScenarioForm } from './components/ScenarioForm'
import { ResultsPanel } from './components/ResultsPanel'
import { SensitivitySimulator } from './components/SensitivitySimulator'
import { CostOptimizer } from './components/CostOptimizer'
import { ComingSoon } from './components/ComingSoon'

const DEFAULT_LAMBDA = 15

function App() {
  const [baseLambda, setBaseLambda] = useState(DEFAULT_LAMBDA)
  const [inputs, setInputs] = useState<QueueInputs>({ lambda: DEFAULT_LAMBDA, mu: 8, c: 2 })

  const metrics = useMemo(() => calculateMetrics(inputs), [inputs])
  const recommendedC = useMemo(
    () => recommendServers(inputs.lambda, inputs.mu),
    [inputs.lambda, inputs.mu],
  )

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-5xl px-4 py-6">
          <p className="text-xs font-semibold uppercase tracking-wide text-emerald-600">
            MVP · Teoría de Colas
          </p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">Acopio Amigo</h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-500">
            Herramienta de apoyo a la decisión para centros de acopio post-desastre: estima
            tiempos de espera, identifica cuellos de botella y recomienda cuántos puestos de
            entrega habilitar ante distintos niveles de demanda.
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-6 px-4 py-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <ScenarioForm
            baseLambda={baseLambda}
            inputs={inputs}
            onChange={setInputs}
            onBaseLambdaChange={(value) => {
              setBaseLambda(value)
              setInputs((prev) => ({ ...prev, lambda: value }))
            }}
          />
          <ResultsPanel metrics={metrics} recommendedC={recommendedC} currentC={inputs.c} />
        </div>

        <SensitivitySimulator mu={inputs.mu} c={inputs.c} currentLambda={inputs.lambda} />

        <CostOptimizer lambda={inputs.lambda} mu={inputs.mu} />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <ComingSoon
            title="Capacidad finita del centro (M/M/c/K)"
            description="Modelar el límite físico de personas que puede recibir el centro de acopio simultáneamente."
          />
          <ComingSoon
            title="Comparador de escenarios guardados"
            description="Guardar y comparar varios escenarios (distintos centros o desastres) lado a lado."
          />
        </div>
      </main>

      <footer className="border-t border-slate-200 bg-white py-4 text-center text-xs text-slate-400">
        Proyecto académico — Investigación de Operaciones II (UNET). Datos simulados con fines
        educativos.
      </footer>
    </div>
  )
}

export default App
