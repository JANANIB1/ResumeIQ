import axios from 'axios'
import { supabase } from './supabase'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 60000,   // 60s — Gemini calls can be slow on free tier
})

// Attach current Supabase JWT before every request
api.interceptors.request.use(async (config) => {
  const { data: { session } } = await supabase.auth.getSession()
  if (session?.access_token) {
    config.headers.Authorization = `Bearer ${session.access_token}`
  }
  return config
})

// Normalize error shape — always throw { message, status }
api.interceptors.response.use(
  (res) => res,
  (err) => {
    const message =
      err.response?.data?.error ||
      err.response?.data?.detail ||
      err.message ||
      'Something went wrong'
    const status = err.response?.status ?? 0
    return Promise.reject({ message, status })
  }
)

export default api
