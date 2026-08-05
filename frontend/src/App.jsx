import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from './context/AuthContext'
import { ThemeProvider } from './context/ThemeContext'
import AuthGuard from './components/auth/AuthGuard'

// Pages — lazy-imported for code splitting
import { lazy, Suspense } from 'react'

const Landing    = lazy(() => import('./pages/Landing'))
const Login      = lazy(() => import('./pages/Login'))
const Signup     = lazy(() => import('./pages/Signup'))
const Dashboard  = lazy(() => import('./pages/Dashboard'))
const Analyze    = lazy(() => import('./pages/Analyze'))
const Results    = lazy(() => import('./pages/Results'))
const Interview  = lazy(() => import('./pages/Interview'))
const History    = lazy(() => import('./pages/History'))

function PageLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <span className="h-5 w-5 rounded-full border-2 border-[var(--border-strong)] border-t-[var(--accent)] animate-spin-slow inline-block" />
    </div>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              {/* Public */}
              <Route path="/"        element={<Landing />} />
              <Route path="/login"   element={<Login />} />
              <Route path="/signup"  element={<Signup />} />

              {/* Protected */}
              <Route path="/dashboard" element={<AuthGuard><Dashboard /></AuthGuard>} />
              <Route path="/analyze"   element={<AuthGuard><Analyze /></AuthGuard>} />
              <Route path="/results/:id" element={<AuthGuard><Results /></AuthGuard>} />
              <Route path="/interview/:id" element={<AuthGuard><Interview /></AuthGuard>} />
              <Route path="/history"   element={<AuthGuard><History /></AuthGuard>} />

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>

          <Toaster
            position="bottom-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: 'var(--bg-elevated)',
                color: 'var(--text)',
                border: '1px solid var(--border-strong)',
                borderRadius: '6px',
                fontSize: '13px',
                fontFamily: 'Inter, sans-serif',
                maxWidth: '360px',
              },
              success: {
                iconTheme: { primary: '#22c55e', secondary: 'transparent' },
              },
              error: {
                iconTheme: { primary: '#ff4444', secondary: 'transparent' },
              },
            }}
          />
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  )
}
