import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

// Reportes de la tabla "reportes" de Supabase.
export default function useReports(userId) {
  const [reports, setReports] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    const { data, error: err } = await supabase.from('reportes').select('*').order('created_at', { ascending: false })
    if (err) setError('No se pudieron cargar los reportes.')
    else setReports(data)
    setLoading(false)
  }, [])

  useEffect(() => {
    load()
  }, [load, userId])

  // Devuelve el reporte guardado; lanza error si Supabase lo rechaza
  const add = useCallback(async (row) => {
    const { data, error: err } = await supabase.from('reportes').insert(row).select().single()
    if (err) throw err
    setReports((prev) => [data, ...prev])
    return data
  }, [])

  return { reports, loading, error, reload: load, add }
}
