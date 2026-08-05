import clsx from 'clsx'

const RADIUS   = 44
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

function scoreColor(score) {
  if (score >= 75) return 'var(--success)'
  if (score >= 50) return 'var(--warning)'
  return 'var(--danger)'
}

function scoreLabel(score) {
  if (score >= 75) return 'Strong'
  if (score >= 50) return 'Moderate'
  return 'Weak'
}

export default function ScoreGauge({ score, label, size = 'lg' }) {
  const clamped  = Math.max(0, Math.min(100, score))
  const filled   = (clamped / 100) * CIRCUMFERENCE
  const color    = scoreColor(clamped)
  const isLarge  = size === 'lg'
  const svgSize  = isLarge ? 120 : 88
  const cx       = svgSize / 2
  const r        = isLarge ? RADIUS : 32
  const circ     = 2 * Math.PI * r
  const filledR  = (clamped / 100) * circ

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative">
        <svg
          width={svgSize}
          height={svgSize}
          viewBox={`0 0 ${svgSize} ${svgSize}`}
          aria-label={`${label}: ${clamped}`}
        >
          {/* Track */}
          <circle
            cx={cx} cy={cx} r={r}
            fill="none"
            stroke="var(--border-strong)"
            strokeWidth={isLarge ? 5 : 4}
          />
          {/* Progress */}
          <circle
            cx={cx} cy={cx} r={r}
            fill="none"
            stroke={color}
            strokeWidth={isLarge ? 5 : 4}
            strokeDasharray={`${filledR} ${circ}`}
            strokeLinecap="round"
            transform={`rotate(-90 ${cx} ${cx})`}
            style={{ transition: 'stroke-dasharray 0.6s ease' }}
          />
        </svg>

        {/* Score number */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span
            className={clsx(
              'score-display font-semibold leading-none',
              isLarge ? 'text-3xl' : 'text-xl'
            )}
          >
            {clamped}
          </span>
        </div>
      </div>

      <div className="text-center space-y-0.5">
        <p className="text-xs font-medium text-[var(--text-muted)] uppercase tracking-widest">
          {label}
        </p>
        <p className="text-2xs" style={{ color }}>
          {scoreLabel(clamped)}
        </p>
      </div>
    </div>
  )
}
