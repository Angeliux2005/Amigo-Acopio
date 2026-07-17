import { useCallback, useEffect, useState } from 'react'
import { deletePreset, listPresets, savePreset, type DemandPreset, type NewPreset } from '../lib/db'

export function usePresets() {
  const [presets, setPresets] = useState<DemandPreset[]>([])
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    setLoading(true)
    try {
      setPresets(await listPresets())
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  const add = useCallback(
    async (preset: NewPreset) => {
      await savePreset(preset)
      await refresh()
    },
    [refresh],
  )

  const remove = useCallback(
    async (id: number) => {
      await deletePreset(id)
      await refresh()
    },
    [refresh],
  )

  return { presets, loading, add, remove }
}
