import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Trash2, FileText, Search, Plus } from 'lucide-react'
import PageShell from '../components/layout/PageShell'
import AnalysisCard from '../components/dashboard/AnalysisCard'
import Button from '../components/ui/Button'
import Skeleton from '../components/ui/Skeleton'
import { useHistory } from '../hooks/useHistory'
import toast from 'react-hot-toast'

// ─── Loading skeleton ──────────────────────────────────────────

function HistorySkeleton() {
  return (
    <div className="space-y-1.5">
      {[1, 2, 3, 4, 5].map(i => (
        <div key={i} className="card p-4 flex items-center gap-4">
          <Skeleton className="h-5 w-10 rounded-full" />
          <div className="flex-1 space-y-1.5">
            <Skeleton className="h-3.5 w-56" />
            <Skeleton className="h-3 w-36" />
          </div>
          <Skeleton className="h-4 w-4 rounded" />
        </div>
      ))}
    </div>
  )
}

// ─── Empty state ───────────────────────────────────────────────

function EmptyState({ onAnalyze }) {
  return (
    <div className="card p-16 flex flex-col items-center justify-center text-center space-y-4">
      <div className="h-12 w-12 rounded-full border border-[var(--border)]
                      flex items-center justify-center">
        <FileText size={20} className="text-[var(--text-muted)]" />
      </div>
      <div className="space-y-1.5 max-w-xs">
        <p className="text-sm font-medium">No analyses yet</p>
        <p className="text-xs text-[var(--text-muted)] leading-relaxed">
          Your resume analysis history will appear here after your first run.
        </p>
      </div>
      <Button variant="accent" size="md" onClick={onAnalyze}>
        <Plus size={13} />
        Analyze a resume
      </Button>
    </div>
  )
}

// ─── Empty search results ──────────────────────────────────────

function NoSearchResults({ query, onClear }) {
  return (
    <div className="card p-10 flex flex-col items-center text-center space-y-3">
      <Search size={18} className="text-[var(--text-muted)]" />
      <div className="space-y-1">
        <p className="text-sm font-medium">No results for "{query}"</p>
        <p className="text-xs text-[var(--text-muted)]">Try a different job title or company name.</p>
      </div>
      <button
        onClick={onClear}
        className="text-xs text-[var(--text-muted)] hover:text-[var(--text)] transition-colors"
      >
        Clear search
      </button>
    </div>
  )
}

// ─── Delete confirmation row (inline) ─────────────────────────

function DeletableCard({ analysis, onDelete }) {
  const [confirming, setConfirming] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const handleDelete = async (e) => {
    e.stopPropagation()
    if (!confirming) { setConfirming(true); return }
    setDeleting(true)
    await onDelete(analysis.id)
    // Parent state updates remove the card; no need to setDeleting(false)
  }

  return (
    <div className="relative group">
      <AnalysisCard analysis={analysis} />
      {/* Delete button — appears on hover */}
      <div className="absolute right-10 top-1/2 -translate-y-1/2
                      opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={handleDelete}
          disabled={deleting}
          className={`
            flex items-center gap-1 px-2 py-1 rounded-[5px] text-2xs font-medium
            transition-colors disabled:opacity-50
            ${confirming
              ? 'bg-[rgba(255,68,68,0.12)] text-[var(--danger)] border border-[rgba(255,68,68,0.3)]'
              : 'bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:text-[var(--danger)] border border-[var(--border)]'
            }
          `}
        >
          <Trash2 size={10} />
          {confirming ? 'Confirm' : 'Delete'}
        </button>
      </div>
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────

export default function History() {
  const navigate = useNavigate()
  const { analyses, loading, deleteAnalysis } = useHistory()
  const [query, setQuery] = useState('')

  const filtered = query.trim()
    ? analyses.filter(a =>
        a.job_title?.toLowerCase().includes(query.toLowerCase()) ||
        a.company_name?.toLowerCase().includes(query.toLowerCase())
      )
    : analyses

  const handleDelete = async (id) => {
    try {
      await deleteAnalysis(id)
      toast.success('Analysis deleted.')
    } catch {
      toast.error('Could not delete. Please try again.')
    }
  }

  return (
    <PageShell>
      <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">

        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-0.5">
            <h1 className="text-xl font-semibold tracking-tight">History</h1>
            {!loading && analyses.length > 0 && (
              <p className="text-sm text-[var(--text-muted)]">
                {analyses.length} {analyses.length === 1 ? 'analysis' : 'analyses'} saved
              </p>
            )}
          </div>
          <Button variant="accent" size="md" onClick={() => navigate('/analyze')}>
            <Plus size={13} />
            New analysis
          </Button>
        </div>

        {/* Search — only shown when there's something to search */}
        {!loading && analyses.length > 2 && (
          <div className="relative">
            <Search
              size={13}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
            />
            <input
              type="search"
              placeholder="Search by job title or company…"
              value={query}
              onChange={e => setQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 rounded-[6px] bg-[var(--bg-surface)]
                         border border-[var(--border)] text-sm text-[var(--text)]
                         placeholder:text-[var(--text-subtle)]
                         focus:outline-none focus:border-[var(--border-strong)]
                         transition-colors"
            />
          </div>
        )}

        {/* Content */}
        {loading ? (
          <HistorySkeleton />
        ) : analyses.length === 0 ? (
          <EmptyState onAnalyze={() => navigate('/analyze')} />
        ) : filtered.length === 0 ? (
          <NoSearchResults query={query} onClear={() => setQuery('')} />
        ) : (
          <div className="space-y-1.5">
            {filtered.map(analysis => (
              <DeletableCard
                key={analysis.id}
                analysis={analysis}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}

      </div>
    </PageShell>
  )
}
