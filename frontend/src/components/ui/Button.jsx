import clsx from 'clsx'

const VARIANTS = {
  primary:  'bg-[var(--text)] text-[var(--bg)] hover:opacity-90',
  accent:   'bg-[var(--accent)] text-[var(--accent-text)] hover:bg-[var(--accent-dim)]',
  ghost:    'bg-transparent text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--bg-surface)]',
  danger:   'bg-transparent text-[var(--danger)] hover:bg-[rgba(255,68,68,0.08)] border border-[var(--danger)]',
  outline:  'bg-transparent text-[var(--text)] border border-[var(--border)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface)]',
}

const SIZES = {
  sm:  'px-3 py-1.5 text-xs gap-1.5',
  md:  'px-4 py-2   text-sm gap-2',
  lg:  'px-5 py-2.5 text-sm gap-2',
}

export default function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  loading = false,
  disabled,
  children,
  ...props
}) {
  return (
    <button
      disabled={disabled || loading}
      className={clsx(
        'inline-flex items-center justify-center rounded-[6px] font-medium',
        'transition-colors disabled:opacity-50 disabled:cursor-not-allowed',
        VARIANTS[variant],
        SIZES[size],
        className
      )}
      {...props}
    >
      {loading && (
        <span className="h-3.5 w-3.5 rounded-full border-2 border-current
                         border-t-transparent animate-spin-slow" />
      )}
      {children}
    </button>
  )
}
