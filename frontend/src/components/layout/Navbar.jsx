import { Link, NavLink, useNavigate } from 'react-router-dom'
import { Sun, Moon, LogOut, Plus } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'
import toast from 'react-hot-toast'

const NAV_LINKS = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/history',   label: 'History' },
]

export default function Navbar() {
  const { user, signOut } = useAuth()
  const { dark, toggleTheme } = useTheme()
  const navigate = useNavigate()

  const handleSignOut = async () => {
    await signOut()
    toast.success('Signed out.')
    navigate('/')
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--bg)]
                       backdrop-blur-sm bg-opacity-90">
      <div className="max-w-5xl mx-auto px-4 h-12 flex items-center justify-between gap-4">
        {/* Logo */}
        <Link to="/dashboard" className="inline-flex items-center gap-2 text-sm font-semibold flex-shrink-0">
          <span className="font-mono text-[var(--accent)] font-bold">R</span>
          <span>ResumeIQ</span>
        </Link>

        {/* Nav links */}
        <nav className="hidden sm:flex items-center gap-1">
          {NAV_LINKS.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `px-3 py-1.5 rounded-[5px] text-xs font-medium transition-colors ${
                  isActive
                    ? 'bg-[var(--bg-elevated)] text-[var(--text)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--bg-surface)]'
                }`
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>

        {/* Right actions */}
        <div className="flex items-center gap-1 ml-auto">
          {/* New analysis CTA */}
          <Link
            to="/analyze"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5
                       rounded-[5px] bg-[var(--accent)] text-[var(--accent-text)]
                       text-xs font-medium hover:bg-[var(--accent-dim)] transition-colors"
          >
            <Plus size={12} strokeWidth={2.5} />
            New analysis
          </Link>

          {/* Theme toggle */}
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="h-8 w-8 flex items-center justify-center rounded-[5px]
                       text-[var(--text-muted)] hover:text-[var(--text)]
                       hover:bg-[var(--bg-surface)] transition-colors"
          >
            {dark ? <Sun size={14} /> : <Moon size={14} />}
          </button>

          {/* User avatar + sign out */}
          <div className="relative group">
            <button
              className="h-8 w-8 rounded-full flex items-center justify-center
                         bg-[var(--bg-elevated)] border border-[var(--border)]
                         text-xs font-medium text-[var(--text-muted)]
                         hover:border-[var(--border-strong)] transition-colors"
            >
              {user?.email?.[0]?.toUpperCase() ?? '?'}
            </button>
            {/* Dropdown */}
            <div className="absolute right-0 top-full mt-1.5 w-52 card py-1
                            opacity-0 pointer-events-none group-hover:opacity-100
                            group-hover:pointer-events-auto transition-opacity z-50">
              <div className="px-3 py-2 border-b border-[var(--border)]">
                <p className="text-xs font-medium truncate">{user?.email}</p>
              </div>
              <button
                onClick={handleSignOut}
                className="w-full flex items-center gap-2 px-3 py-2 text-xs
                           text-[var(--text-muted)] hover:text-[var(--danger)]
                           hover:bg-[var(--bg-elevated)] transition-colors"
              >
                <LogOut size={12} />
                Sign out
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}
