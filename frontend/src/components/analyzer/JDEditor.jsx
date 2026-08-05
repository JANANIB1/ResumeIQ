export default function JDEditor({ value, onChange }) {
  const count = value.trim().length

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <label className="text-xs font-medium text-[var(--text-muted)]">
          Job description
        </label>
        <span className={`text-2xs font-mono ${count < 50 ? 'text-[var(--warning)]' : 'text-[var(--text-subtle)]'}`}>
          {count} chars{count < 50 && count > 0 ? ' · too short' : ''}
        </span>
      </div>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Paste the full job description here — title, responsibilities, requirements…"
        rows={10}
        className="w-full px-3 py-2.5 rounded-[6px] resize-y
                   bg-[var(--bg-surface)] border border-[var(--border)]
                   text-sm text-[var(--text)] placeholder:text-[var(--text-subtle)]
                   focus:outline-none focus:border-[var(--border-strong)]
                   font-sans leading-relaxed transition-colors"
      />
      <p className="text-2xs text-[var(--text-subtle)]">
        More detail → better analysis. Include the full requirements section.
      </p>
    </div>
  )
}
