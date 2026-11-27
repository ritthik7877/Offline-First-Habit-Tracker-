interface ProgressRingProps {
  completed: number
  total: number
}

const RADIUS = 48
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

export function ProgressRing({ completed, total }: ProgressRingProps) {
  const progress = total === 0 ? 0 : completed / total
  const offset = CIRCUMFERENCE * (1 - progress)

  return (
    <div
      className="progress-ring"
      role="img"
      aria-label={`${completed} of ${total} habits completed today`}
    >
      <svg width="116" height="116" viewBox="0 0 116 116" aria-hidden="true">
        <circle className="progress-ring-track" cx="58" cy="58" r={RADIUS} />
        <circle
          className="progress-ring-value"
          cx="58"
          cy="58"
          r={RADIUS}
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="progress-ring-label" aria-hidden="true">
        <strong>{total === 0 ? '—' : `${Math.round(progress * 100)}%`}</strong>
        <span>complete</span>
      </div>
    </div>
  )
}
