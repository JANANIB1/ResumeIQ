import { useState, useEffect } from 'react'
import api from '../lib/api'

export function useInterview(analysisId) {
  const [interview, setInterview] = useState(null)
  const [loading, setLoading]     = useState(true)
  const [generating, setGenerating] = useState(false)
  const [error, setError]         = useState(null)

  // On mount: check if questions already exist for this analysis
  useEffect(() => {
    if (!analysisId) return
    api.get(`/api/v1/interview/${analysisId}`)
      .then(({ data }) => setInterview(data))
      .catch(() => {})                        // null means not generated yet — that's fine
      .finally(() => setLoading(false))
  }, [analysisId])

  const generate = async (numQuestions = 10) => {
    setGenerating(true)
    setError(null)
    try {
      const { data } = await api.post('/api/v1/interview', {
        analysis_id: analysisId,
        num_questions: numQuestions,
      })
      setInterview(data)
      return data
    } catch (err) {
      setError(err.message)
      return null
    } finally {
      setGenerating(false)
    }
  }

  return { interview, loading, generating, error, generate }
}
