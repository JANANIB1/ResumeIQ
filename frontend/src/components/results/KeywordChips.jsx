import { CheckCircle2, XCircle } from 'lucide-react'

export function MatchingSkills({ skills = [] }) {
  if (!skills.length) return <EmptyChips message="No matching skills found." />
  return (
    <div className="flex flex-wrap gap-1.5">
      {skills.map((s) => (
        <span
          key={s}
          className="inline-flex items-center gap-1 badge badge-success"
        >
          <CheckCircle2 size={10} />
          {s}
        </span>
      ))}
    </div>
  )
}

export function MissingKeywords({ keywords = [] }) {
  if (!keywords.length) return <EmptyChips message="No missing keywords — great coverage." />
  return (
    <div className="flex flex-wrap gap-1.5">
      {keywords.map((k) => (
        <span
          key={k}
          className="inline-flex items-center gap-1 badge badge-warning"
        >
          <XCircle size={10} />
          {k}
        </span>
      ))}
    </div>
  )
}

function EmptyChips({ message }) {
  return <p className="text-xs text-[var(--text-muted)] italic">{message}</p>
}
