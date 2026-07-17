import { useCallback, useEffect, useState } from 'react'
import { deleteScenario, listScenarios, saveScenario, type NewScenario, type Scenario } from '../lib/db'

export function useScenarios() {
  const [scenarios, setScenarios] = useState<Scenario[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    setLoading(true)
    try {
      setScenarios(await listScenarios())
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo cargar la base de datos.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  const save = useCallback(
    async (scenario: NewScenario) => {
      await saveScenario(scenario)
      await refresh()
    },
    [refresh],
  )

  const remove = useCallback(
    async (id: number) => {
      await deleteScenario(id)
      await refresh()
    },
    [refresh],
  )

  return { scenarios, loading, error, save, remove, refresh }
}
