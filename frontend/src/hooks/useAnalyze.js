import { useState } from 'react'
import api from '../lib/api'

export function useAnalyze() {
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState(null)

  const analyze = async (resumeFile, jobDescription) => {
    setLoading(true)
    setError(null)

    const form = new FormData()
    form.append('resume', resumeFile)
    form.append('job_description', jobDescription)

    try {
      const { data } = await api.post('/api/v1/analyze', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      return data          // AnalysisResponse
    } catch (err) {
      setError(err.message)
      return null
    } finally {
      setLoading(false)
    }
  }

  return { analyze, loading, error }
}
