import { useNavigate } from 'react-router-dom'
import { Plus, FileText, TrendingUp, Clock } from 'lucide-react'
import PageShell from '../components/layout/PageShell'
import AnalysisCard from '../components/dashboard/AnalysisCard'
import Skeleton from '../components/ui/Skeleton'
import Button from '../components/ui/Button'
import { useHistory } from '../hooks/useHistory'
import { useAuth } from '../context/AuthContext'

function StatCard({ label, value, icon: Icon, sub }) {
  return (
    <div className="card p-4 space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-xs text-[var(--text-muted)] font-medium uppercase tracking-widest">
          {label}
        </p>
        <Icon size={13} className="text-[var(--text-subtle)]" />
      </div>
      <div>
        <p className="score-display text-2xl font-semibold">{value}</p>
        {sub && <p className="text-xs text-[var(--text-muted)] mt-0.5">{sub}</p>}
      </div>
    </div>
  )
}

function DashboardSkeleton() {
  return (
    <div className="space-y-8 animate-fade-in">
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {[1, 2, 3].map(i => (
          <div key={i} className="card p-4 space-y-3">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-7 w-12" />
          </div>
        ))}
      </div>
      <div className="space-y-2">
        {[1, 2, 3].map(i => (
          <div key={i} className="card p-4 flex items-center gap-4">
            <Skeleton className="h-5 w-8 rounded-full" />
            <div className="flex-1 space-y-1.5">
              <Skeleton className="h-3.5 w-48" />
              <Skeleton className="h-3 w-32" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function EmptyState({ onAnalyze }) {
  return (
    <div className="card p-12 flex flex-col items-center justify-center text-center space-y-4">
      <div className="h-12 w-12 rounded-full border border-[var(--border)] flex items-center justify-center">
        <FileText size={20} className="text-[var(--text-muted)]" />
      </div>
      <div className="space-y-1.5 max-w-xs">
        <p className="text-sm font-medium">No analyses yet</p>
        <p className="text-xs text-[var(--text-muted)] leading-relaxed">
          Upload a resume and paste a job description to get your first ATS score.
        </p>
      </div>
      <Button variant="accent" size="md" onClick={onAnalyze}>
        <Plus size={13} />
        Analyze a resume
      </Button>
    </div>
  )
}

function avgScore(analyses, key) {
  if (!analyses.length) return '—'
  const sum = analyses.reduce((acc, a) => acc + (a[key] ?? 0), 0)
  return Math.round(sum / analyses.length)
}

function bestScore(analyses) {
  if (!analyses.length) return '—'
  return Math.max(...analyses.map(a => a.ats_score))
}

export default function Dashboard() {
  const { user } = useAuth()
  const { analyses, loading } = useHistory()
  const navigate = useNavigate()

  const firstName = user?.user_metadata?.full_name?.split(' ')[0]
    ?? user?.email?.split('@')[0]
    ?? 'there'

  const recent = analyses.slice(0, 5)

  return (
    <PageShell>
      <div className="max-w-3xl mx-auto space-y-8 animate-fade-in">

        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-0.5">
            <h1 className="text-xl font-semibold tracking-tight">
              Good to see you, {firstName}
            </h1>
            <p className="text-sm text-[var(--text-muted)]">
              {analyses.length
                ? `${analyses.length} ${analyses.length === 1 ? 'analysis' : 'analyses'} on record.`
                : 'Start by analyzing your first resume.'}
            </p>
          </div>
          <Button variant="accent" size="md" onClick={() => navigate('/analyze')}>
            <Plus size={13} />
            New analysis
          </Button>
        </div>

        {loading ? (
          <DashboardSkeleton />
        ) : analyses.length === 0 ? (
          <EmptyState onAnalyze={() => navigate('/analyze')} />
        ) : (
          <>
            {/* Stats row */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <StatCard
                label="Analyses"
                value={analyses.length}
                icon={FileText}
                sub="total runs"
              />
              <StatCard
                label="Avg ATS"
                value={avgScore(analyses, 'ats_score')}
                icon={TrendingUp}
                sub="across all roles"
              />
              <StatCard
                label="Best score"
                value={bestScore(analyses)}
                icon={Clock}
                sub="highest ATS"
              />
            </div>

            {/* Recent analyses */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-medium text-[var(--text-muted)] uppercase tracking-widest">
                  Recent analyses
                </h2>
                {analyses.length > 5 && (
                  <button
                    onClick={() => navigate('/history')}
                    className="text-xs text-[var(--text-muted)] hover:text-[var(--text)]
                               transition-colors"
                  >
                    View all →
                  </button>
                )}
              </div>

              <div className="space-y-1.5">
                {recent.map(analysis => (
                  <AnalysisCard key={analysis.id} analysis={analysis} compact />
                ))}
              </div>
            </div>
          </>
        )}

      </div>
    </PageShell>
  )
}
