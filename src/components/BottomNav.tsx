import { CheckCheck, Sprout } from 'lucide-react'

export type AppSection = 'today' | 'habits'

interface BottomNavProps {
  active: AppSection
  onChange: (section: AppSection) => void
}

export function BottomNav({ active, onChange }: BottomNavProps) {
  return (
    <nav className="nav-bar" aria-label="Main navigation">
      <div className="nav-list">
        <button
          className="nav-item"
          type="button"
          aria-current={active === 'today' ? 'page' : undefined}
          onClick={() => onChange('today')}
        >
          <CheckCheck size={19} aria-hidden="true" />
          Today
        </button>
        <button
          className="nav-item"
          type="button"
          aria-current={active === 'habits' ? 'page' : undefined}
          onClick={() => onChange('habits')}
        >
          <Sprout size={19} aria-hidden="true" />
          Habits
        </button>
      </div>
    </nav>
  )
}
