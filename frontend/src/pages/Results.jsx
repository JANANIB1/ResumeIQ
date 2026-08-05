import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  CheckCircle2, XCircle, Zap, AlertTriangle,
  Lightbulb, Briefcase, ArrowLeft, Building2, Calendar
} from 'lucide-react'
import toast from 'react-hot-toast'
import PageShell from '../components/layout/PageShell'
import ScoreGauge from '../components/results/ScoreGauge'
import { MatchingSkills, MissingKeywords } from '../components/results/KeywordChips'
import SectionPanel from '../components/results/SectionPanel'
import ReportActions from '../components/results/ReportActions'
import Skeleton from '../components/ui/Skeleton'
import api from '../lib/api'

function ResultsSkeleton() {
  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center gap-3">
        <Skeleton className="h-4 w-4" />
        <Skeleton className="h-4 w-24" />
      </div>
      {/* Score hero skeleton */}
      <div className="card p-8">
        <div className="flex flex-col sm:flex-row items-center gap-8">
          <div className="flex gap-8">
            <Skeleton className="h-[120px] w-[120px] rounded-full" />
            <Skeleton className="h-[88px] w-[88px] rounded-full self-center" />
          </div>
          <div className="flex-1 space-y-3 w-full">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="h-4 w-4/6" />
          </div>
        </div>
      </div>
      {[1, 2, 3, 4].map(i => (
        <div key={i} className="card p-5 space-y-3">
          <Skeleton className="h-3 w-32" />
          <div className="flex flex-wrap gap-2">
            {[80, 64, 72, 56, 88].map(w => <Skeleton key={w} className="h-5 rounded-full" style={{ width: w }} />)}
          </div>
        </div>
      ))}
    </div>
  )
}

function formatDate(iso) {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
  })
}

export default function Results() {
  const { id }           = useParams()
  const navigate         = useNavigate()
  const [analysis, setAnalysis] = useState(null)
  const [loading, setLoading]   = useState(true)

  useEffect(() => {
    if (!id) return
    api.get(`/api/v1/history/${id}`)
      .then(({ data }) => setAnalysis(data))
      .catch(() => {
        toast.error('Could not load this analysis.')
        navigate('/history')
      })
      .finally(() => setLoading(false))
  }, [id])

  if (loading) {
    return (
      <PageShell>
        <div className="max-w-3xl mx-auto">
          <ResultsSkeleton />
        </div>
      </PageShell>
    )
  }

  if (!analysis) return null

  const r = analysis.result

  return (
    <PageShell>
      <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">

        {/* Breadcrumb */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-1.5 text-xs text-[var(--text-muted)]
                       hover:text-[var(--text)] transition-colors"
          >
            <ArrowLeft size={13} />
            Back
          </button>
          <div className="flex items-center gap-3 text-xs text-[var(--text-muted)]">
            {analysis.company_name && (
              <span className="flex items-center gap-1">
                <Building2 size={11} />
                {analysis.company_name}
              </span>
            )}
            <span className="flex items-center gap-1">
              <Calendar size={11} />
              {formatDate(analysis.created_at)}
            </span>
          </div>
        </div>

        {/* Page title */}
        <div>
          <h1 className="text-xl font-semibold tracking-tight truncate">
            {analysis.job_title}
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-0.5">Analysis report</p>
        </div>

        {/* ─── HERO: Scores + Executive Summary ───────────────── */}
        <div className="card p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row items-center gap-8">
            {/* Scores */}
            <div className="flex items-center gap-8 flex-shrink-0">
              <ScoreGauge score={r.ats_score} label="ATS Score" size="lg" />
              <div className="w-px h-16 bg-[var(--border)] hidden sm:block" />
              <ScoreGauge score={r.placement_score} label="Placement" size="sm" />
            </div>

            {/* Divider — horizontal on mobile */}
            <div className="w-full h-px bg-[var(--border)] sm:hidden" />

            {/* Executive Summary */}
            <div className="flex-1 space-y-2 w-full">
              <p className="text-2xs font-medium text-[var(--text-muted)] uppercase tracking-widest">
                Executive summary
              </p>
              <p className="text-sm text-[var(--text)] leading-relaxed">
                {r.executive_summary}
              </p>
            </div>
          </div>
        </div>

        {/* ─── Score interpretation bar ────────────────────────── */}
        <div className="grid grid-cols-3 gap-3 text-center">
          {[
            { range: '0–49', label: 'Low match', color: 'var(--danger)' },
            { range: '50–74', label: 'Moderate', color: 'var(--warning)' },
            { range: '75–100', label: 'Strong match', color: 'var(--success)' },
          ].map(({ range, label, color }) => (
            <div key={range} className="card p-3 space-y-0.5">
              <p className="score-display text-xs font-semibold" style={{ color }}>{range}</p>
              <p className="text-2xs text-[var(--text-muted)]">{label}</p>
            </div>
          ))}
        </div>

        {/* ─── Keywords ────────────────────────────────────────── */}
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="card p-5 space-y-3">
            <div className="flex items-center gap-2">
              <CheckCircle2 size={13} className="text-[var(--success)]" />
              <p className="text-xs font-medium uppercase tracking-widest text-[var(--text-muted)]">
                Matching skills
              </p>
              <span className="badge badge-success ml-auto">{r.matching_skills.length}</span>
            </div>
            <MatchingSkills skills={r.matching_skills} />
          </div>

          <div className="card p-5 space-y-3">
            <div className="flex items-center gap-2">
              <XCircle size={13} className="text-[var(--warning)]" />
              <p className="text-xs font-medium uppercase tracking-widest text-[var(--text-muted)]">
                Missing keywords
              </p>
              <span className="badge badge-warning ml-auto">{r.missing_keywords.length}</span>
            </div>
            <MissingKeywords keywords={r.missing_keywords} />
          </div>
        </div>

        {/* ─── Analysis sections ───────────────────────────────── */}
        <div className="space-y-3">
          <SectionPanel
            title="Strengths"
            items={r.strengths}
            variant="success"
            icon={Zap}
            defaultOpen={true}
            emptyMessage="No specific strengths identified."
          />
          <SectionPanel
            title="Weaknesses"
            items={r.weaknesses}
            variant="danger"
            icon={AlertTriangle}
            defaultOpen={true}
            emptyMessage="No significant weaknesses identified."
          />
          <SectionPanel
            title="Improvement suggestions"
            items={r.improvement_suggestions}
            variant="accent"
            icon={Lightbulb}
            defaultOpen={true}
            emptyMessage="No suggestions at this time."
          />
          <SectionPanel
            title="Recommended roles"
            items={r.recommended_roles}
            variant="neutral"
            icon={Briefcase}
            defaultOpen={false}
            emptyMessage="No role recommendations generated."
          />
        </div>

        {/* ─── Interview CTA ───────────────────────────────────── */}
        <div className="card p-5 flex flex-col sm:flex-row items-start sm:items-center
                        justify-between gap-4">
          <div className="space-y-0.5">
            <p className="text-sm font-medium">Ready to prep for interviews?</p>
            <p className="text-xs text-[var(--text-muted)]">
              Get role-specific questions generated from this job description.
            </p>
          </div>
          <ReportActions analysisId={analysis.id} />
        </div>

      </div>
    </PageShell>
  )
}
