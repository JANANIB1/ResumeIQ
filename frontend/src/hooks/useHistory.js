import { useState, useEffect, useCallback } from 'react'
import api from '../lib/api'

export function useHistory() {
  const [analyses, setAnalyses] = useState([])
  const [loading, setLoading]   = useState(true)
  const [error, setError]       = useState(null)

  const fetchHistory = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const { data } = await api.get('/api/v1/history?limit=50')
      setAnalyses(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  const fetchOne = async (id) => {
    const { data } = await api.get(`/api/v1/history/${id}`)
    return data
  }

  const deleteAnalysis = async (id) => {
    await api.delete(`/api/v1/history/${id}`)
    setAnalyses((prev) => prev.filter((a) => a.id !== id))
  }

  useEffect(() => { fetchHistory() }, [fetchHistory])

  return { analyses, loading, error, refetch: fetchHistory, fetchOne, deleteAnalysis }
}
