import { useState } from 'react'
import { ChevronDown, ChevronRight } from 'lucide-react'
import clsx from 'clsx'

// variant drives the left-border accent color
const VARIANT_STYLES = {
  success:  'border-l-[var(--success)]',
  danger:   'border-l-[var(--danger)]',
  warning:  'border-l-[var(--warning)]',
  accent:   'border-l-[var(--accent)]',
  neutral:  'border-l-[var(--border-strong)]',
}

export default function SectionPanel({
  title,
  items = [],
  variant = 'neutral',
  icon: Icon,
  defaultOpen = true,
  emptyMessage = 'Nothing to show here.',
}) {
  const [open, setOpen] = useState(defaultOpen)

  return (
    <div className={clsx(
      'card border-l-2 overflow-hidden',
      VARIANT_STYLES[variant]
    )}>
      {/* Header */}
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-5 py-3.5
                   hover:bg-[var(--bg-elevated)] transition-colors text-left"
      >
        <div className="flex items-center gap-2">
          {Icon && <Icon size={14} className="text-[var(--text-muted)] flex-shrink-0" />}
          <span className="text-sm font-medium">{title}</span>
          <span className="badge badge-neutral ml-1">{items.length}</span>
        </div>
        {open
          ? <ChevronDown size={14} className="text-[var(--text-muted)]" />
          : <ChevronRight size={14} className="text-[var(--text-muted)]" />
        }
      </button>

      {/* Body */}
      {open && (
        <div className="px-5 pb-4 border-t border-[var(--border)]">
          {items.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)] italic pt-3">{emptyMessage}</p>
          ) : (
            <ul className="space-y-2.5 pt-3">
              {items.map((item, i) => (
                <li key={i} className="flex gap-3 text-sm text-[var(--text)]">
                  <span className="score-display text-2xs text-[var(--text-subtle)] mt-0.5 flex-shrink-0 w-4">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="leading-relaxed">{item}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
