import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import LoginForm from '../components/auth/LoginForm'

export default function Login() {
  const { user, loading } = useAuth()
  const navigate = useNavigate()

  // Redirect already-logged-in users away from login page
  useEffect(() => {
    if (!loading && user) navigate('/dashboard', { replace: true })
  }, [user, loading, navigate])

  return (
    <div className="min-h-screen flex flex-col">
      {/* Minimal header */}
      <header className="p-6">
        <a href="/" className="inline-flex items-center gap-2 text-sm font-semibold tracking-tight">
          <span className="font-mono text-[var(--accent)] text-base font-bold">R</span>
          <span>ResumeIQ</span>
        </a>
      </header>

      {/* Centered form */}
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <LoginForm />
      </main>
    </div>
  )
}
