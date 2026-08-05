import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

/**
 * Wrap any route element with <AuthGuard> to require authentication.
 * Unauthenticated users are redirected to /login with the intended
 * path saved in location state so we can redirect back after sign-in.
 */
export default function AuthGuard({ children }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    // Avoid flash of redirect during initial session hydration
    return (
      <div className="min-h-screen flex items-center justify-center">
        <span className="h-5 w-5 rounded-full border-2 border-[var(--border-strong)] border-t-[var(--accent)] animate-spin-slow inline-block" />
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  return children
}
