import { ArrowRight, Plus, Sparkles } from 'lucide-react'
import { HabitCard } from '../components/HabitCard'
import { ProgressRing } from '../components/ProgressRing'
import { getLocalDateKey, formatDateLabel } from '../utils/dates'
import type { Completion, Habit } from '../types'

interface TodayProps {
  habits: Habit[]
  completions: Completion[]
  loading: boolean
  error: string | null
  onToggle: (habitId: string, date: string) => Promise<boolean>
  onGoToHabits: () => void
}

export function Today({ habits, completions, loading, error, onToggle, onGoToHabits }: TodayProps) {
  const activeHabits = habits.filter((habit) => !habit.archived)
  const today = getLocalDateKey()
  const completedIds = new Set(
    completions.filter((completion) => completion.date === today).map((completion) => completion.habitId),
  )
  const completed = activeHabits.filter((habit) => completedIds.has(habit.id)).length

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">A fresh start, each day</p>
          <h1>Today</h1>
          <p className="date-label">{formatDateLabel()}</p>
        </div>
        <button className="primary-button" type="button" onClick={onGoToHabits}>
          <Plus size={17} aria-hidden="true" />
          New habit
        </button>
      </div>

      {error && <div className="error-banner" role="alert">{error}</div>}

      <div className="today-layout">
        <section aria-labelledby="today-habits-title">
          <div className="section-heading">
            <h2 id="today-habits-title">Your rituals</h2>
            <span>{completed} of {activeHabits.length} done</span>
          </div>
          {loading ? (
            <div className="empty-state" role="status">Loading your habits…</div>
          ) : activeHabits.length === 0 ? (
            <div className="empty-state">
              <Sparkles className="empty-icon" size={25} aria-hidden="true" />
              <h2>Make room for a good habit</h2>
              <p>Start with one small thing you’d like to do more often. Your progress stays on this device.</p>
              <button className="secondary-button" type="button" onClick={onGoToHabits}>
                Create your first habit <ArrowRight size={15} aria-hidden="true" />
              </button>
            </div>
          ) : (
            <div className="habit-list">
              {activeHabits.map((habit) => (
                <HabitCard
                  key={habit.id}
                  habit={habit}
                  completed={completedIds.has(habit.id)}
                  onToggle={() => { void onToggle(habit.id, today) }}
                />
              ))}
            </div>
          )}
        </section>

        <aside className="progress-panel" aria-label="Today's progress">
          <h2>Daily progress</h2>
          <ProgressRing completed={completed} total={activeHabits.length} />
          <p className="progress-caption">
            {activeHabits.length === 0
              ? 'Your journey starts with one habit'
              : completed === activeHabits.length
                ? 'You showed up for yourself today.'
                : `${activeHabits.length - completed} ${activeHabits.length - completed === 1 ? 'habit' : 'habits'} left for today`}
          </p>
        </aside>
      </div>
    </>
  )
}
