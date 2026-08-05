import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../../context/AuthContext'
import GoogleButton from './GoogleButton'

export default function LoginForm() {
  const { signInWithEmail } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from?.pathname || '/dashboard'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!email || !password) return

    setLoading(true)
    const { error } = await signInWithEmail(email, password)
    setLoading(false)

    if (error) {
      toast.error(error.message === 'Invalid login credentials'
        ? 'Incorrect email or password.'
        : error.message
      )
      return
    }

    navigate(from, { replace: true })
  }

  return (
    <div className="w-full max-w-sm mx-auto space-y-6 animate-fade-in">
      <div className="space-y-1">
        <h1 className="text-xl font-semibold tracking-tight">Welcome back</h1>
        <p className="text-sm text-[var(--text-muted)]">
          Sign in to your ResumeIQ account
        </p>
      </div>

      <GoogleButton label="Sign in with Google" />

      <div className="flex items-center gap-3">
        <hr className="flex-1 divider" />
        <span className="text-xs text-[var(--text-subtle)]">or</span>
        <hr className="flex-1 divider" />
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="space-y-1.5">
          <label htmlFor="email" className="text-xs font-medium text-[var(--text-muted)]">
            Email
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full px-3 py-2.5 rounded-[6px] bg-[var(--bg-surface)]
                       border border-[var(--border)] text-sm text-[var(--text)]
                       placeholder:text-[var(--text-subtle)]
                       focus:outline-none focus:border-[var(--border-strong)]
                       transition-colors"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label htmlFor="password" className="text-xs font-medium text-[var(--text-muted)]">
              Password
            </label>
          </div>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full px-3 py-2.5 rounded-[6px] bg-[var(--bg-surface)]
                       border border-[var(--border)] text-sm text-[var(--text)]
                       placeholder:text-[var(--text-subtle)]
                       focus:outline-none focus:border-[var(--border-strong)]
                       transition-colors"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 px-4 rounded-[6px] bg-[var(--text)] text-[var(--bg)]
                     text-sm font-medium hover:opacity-90 transition-opacity
                     disabled:opacity-50 disabled:cursor-not-allowed mt-1"
        >
          {loading ? 'Signing in…' : 'Sign in'}
        </button>
      </form>

      <p className="text-center text-xs text-[var(--text-muted)]">
        No account?{' '}
        <Link to="/signup" className="text-[var(--text)] hover:opacity-70 transition-opacity font-medium">
          Create one
        </Link>
      </p>
    </div>
  )
}
