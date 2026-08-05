import { useNavigate } from 'react-router-dom'
import { Building2, ArrowRight } from 'lucide-react'

function ScorePill({ score }) {
  const color =
    score >= 75 ? 'badge-success' :
    score >= 50 ? 'badge-warning' :
    'badge-danger'
  return (
    <span className={`badge ${color} score-display font-semibold`}>
      {score}
    </span>
  )
}

function formatDate(iso) {
  const d = new Date(iso)
  const now = new Date()
  const diffDays = Math.floor((now - d) / 86400000)
  if (diffDays === 0) return 'Today'
  if (diffDays === 1) return 'Yesterday'
  if (diffDays < 7) return `${diffDays}d ago`
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export default function AnalysisCard({ analysis, compact = false }) {
  const navigate = useNavigate()

  return (
    <div
      onClick={() => navigate(`/results/${analysis.id}`)}
      className="card p-4 flex items-center gap-4 cursor-pointer
                 hover:border-[var(--border-strong)] transition-colors group"
    >
      {/* Score */}
      <div className="flex-shrink-0">
        <ScorePill score={analysis.ats_score} />
      </div>

      {/* Meta */}
      <div className="flex-1 min-w-0 space-y-0.5">
        <p className="text-sm font-medium truncate leading-snug">{analysis.job_title}</p>
        <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
          {analysis.company_name && (
            <span className="flex items-center gap-1 truncate">
              <Building2 size={10} />
              {analysis.company_name}
            </span>
          )}
          {analysis.company_name && <span>·</span>}
          <span>{formatDate(analysis.created_at)}</span>
          {!compact && (
            <>
              <span>·</span>
              <span>Placement {analysis.placement_score}</span>
            </>
          )}
        </div>
        {!compact && analysis.executive_summary && (
          <p className="text-xs text-[var(--text-muted)] line-clamp-1 mt-1">
            {analysis.executive_summary}
          </p>
        )}
      </div>

      {/* Arrow */}
      <ArrowRight
        size={14}
        className="text-[var(--text-subtle)] group-hover:text-[var(--text-muted)]
                   transition-colors flex-shrink-0"
      />
    </div>
  )
}
