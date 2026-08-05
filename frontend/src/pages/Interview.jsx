import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  ArrowLeft, MessageSquare, RefreshCw,
  ChevronDown, ChevronRight, Zap
} from 'lucide-react'
import PageShell from '../components/layout/PageShell'
import Button from '../components/ui/Button'
import Skeleton from '../components/ui/Skeleton'
import { useInterview } from '../hooks/useInterview'
import clsx from 'clsx'

// ─── Difficulty and category styling ──────────────────────────

const DIFFICULTY_STYLES = {
  easy:   { badge: 'badge-success', label: 'Easy' },
  medium: { badge: 'badge-warning', label: 'Medium' },
  hard:   { badge: 'badge-danger',  label: 'Hard' },
}

const CATEGORY_STYLES = {
  behavioral:  { label: 'Behavioral',  color: 'text-[var(--text-muted)]' },
  technical:   { label: 'Technical',   color: 'text-[var(--accent)]' },
  situational: { label: 'Situational', color: 'text-[var(--warning)]' },
}

const CATEGORY_FILTERS = ['all', 'behavioral', 'technical', 'situational']

// ─── Individual question card ──────────────────────────────────

function QuestionCard({ question, index }) {
  const [open, setOpen] = useState(false)
  const diff = DIFFICULTY_STYLES[question.difficulty] ?? DIFFICULTY_STYLES.medium
  const cat  = CATEGORY_STYLES[question.category]  ?? CATEGORY_STYLES.behavioral

  return (
    <div className="card overflow-hidden">
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-start gap-4 px-5 py-4 text-left
                   hover:bg-[var(--bg-elevated)] transition-colors"
      >
        {/* Index */}
        <span className="score-display text-xs text-[var(--text-subtle)] mt-0.5 flex-shrink-0 w-5">
          {String(index + 1).padStart(2, '0')}
        </span>

        {/* Question text */}
        <div className="flex-1 min-w-0 space-y-1.5">
          <p className="text-sm font-medium leading-snug">{question.question}</p>
          <div className="flex items-center gap-2 flex-wrap">
            <span className={clsx('text-2xs font-medium', cat.color)}>
              {cat.label}
            </span>
            <span className="text-[var(--text-subtle)]">·</span>
            <span className={clsx('badge', diff.badge)}>{diff.label}</span>
          </div>
        </div>

        {/* Expand icon */}
        <span className="text-[var(--text-subtle)] flex-shrink-0 mt-0.5">
          {open
            ? <ChevronDown size={14} />
            : <ChevronRight size={14} />}
        </span>
      </button>

      {/* Tip panel */}
      {open && (
        <div className="px-5 pb-4 border-t border-[var(--border)] bg-[var(--bg-elevated)]">
          <div className="flex items-start gap-2 pt-3">
            <Zap size={12} className="text-[var(--accent)] flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-2xs font-medium text-[var(--text-muted)] uppercase tracking-widest mb-1">
                Answer tip
              </p>
              <p className="text-xs text-[var(--text)] leading-relaxed">
                {question.tip}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// ─── Loading skeleton ──────────────────────────────────────────

function InterviewSkeleton() {
  return (
    <div className="space-y-2 animate-fade-in">
      {[1, 2, 3, 4, 5].map(i => (
        <div key={i} className="card p-5 space-y-2">
          <div className="flex gap-4">
            <Skeleton className="h-3 w-5" />
            <div className="flex-1 space-y-1.5">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-3 w-1/3" />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

// ─── Empty / generate state ────────────────────────────────────

function GeneratePrompt({ onGenerate, generating }) {
  return (
    <div className="card p-12 flex flex-col items-center text-center space-y-4">
      <div className="h-12 w-12 rounded-full border border-[var(--border)]
                      flex items-center justify-center">
        <MessageSquare size={20} className="text-[var(--text-muted)]" />
      </div>
      <div className="space-y-1.5 max-w-xs">
        <p className="text-sm font-medium">No questions yet</p>
        <p className="text-xs text-[var(--text-muted)] leading-relaxed">
          Generate role-specific interview questions based on this analysis.
          Takes about 10 seconds.
        </p>
      </div>
      <Button
        variant="accent"
        size="md"
        onClick={() => onGenerate(10)}
        loading={generating}
      >
        <MessageSquare size={13} />
        Generate 10 questions
      </Button>
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────

export default function Interview() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { interview, loading, generating, generate } = useInterview(id)
  const [activeFilter, setActiveFilter] = useState('all')

  const questions = interview?.questions ?? []
  const filtered = activeFilter === 'all'
    ? questions
    : questions.filter(q => q.category === activeFilter)

  // Category counts for filter tabs
  const counts = CATEGORY_FILTERS.reduce((acc, cat) => {
    acc[cat] = cat === 'all'
      ? questions.length
      : questions.filter(q => q.category === cat).length
    return acc
  }, {})

  return (
    <PageShell>
      <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">

        {/* Header */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => navigate(`/results/${id}`)}
            className="flex items-center gap-1.5 text-xs text-[var(--text-muted)]
                       hover:text-[var(--text)] transition-colors"
          >
            <ArrowLeft size={13} />
            Back to results
          </button>

          {interview && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => generate(10)}
              loading={generating}
            >
              <RefreshCw size={12} />
              Regenerate
            </Button>
          )}
        </div>

        <div className="space-y-1">
          <h1 className="text-xl font-semibold tracking-tight">Interview prep</h1>
          {interview?.role && (
            <p className="text-sm text-[var(--text-muted)]">
              Questions for: <span className="text-[var(--text)]">{interview.role}</span>
            </p>
          )}
        </div>

        {/* Content */}
        {loading ? (
          <InterviewSkeleton />
        ) : !interview ? (
          <GeneratePrompt onGenerate={generate} generating={generating} />
        ) : (
          <>
            {/* Filter tabs */}
            <div className="flex items-center gap-1 p-1 rounded-[7px] bg-[var(--bg-surface)]
                            border border-[var(--border)] w-fit">
              {CATEGORY_FILTERS.map(cat => (
                <button
                  key={cat}
                  onClick={() => setActiveFilter(cat)}
                  className={clsx(
                    'px-3 py-1.5 rounded-[5px] text-xs font-medium capitalize transition-colors',
                    activeFilter === cat
                      ? 'bg-[var(--bg-elevated)] text-[var(--text)] border border-[var(--border-strong)]'
                      : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                  )}
                >
                  {cat}
                  {counts[cat] > 0 && (
                    <span className="ml-1.5 score-display text-[var(--text-subtle)]">
                      {counts[cat]}
                    </span>
                  )}
                </button>
              ))}
            </div>

            {/* Questions list */}
            {generating ? (
              <InterviewSkeleton />
            ) : filtered.length === 0 ? (
              <div className="card p-8 text-center">
                <p className="text-sm text-[var(--text-muted)]">
                  No {activeFilter} questions in this set.
                </p>
              </div>
            ) : (
              <div className="space-y-1.5">
                {filtered.map((q, i) => (
                  <QuestionCard key={i} question={q} index={i} />
                ))}
              </div>
            )}
          </>
        )}

      </div>
    </PageShell>
  )
}
