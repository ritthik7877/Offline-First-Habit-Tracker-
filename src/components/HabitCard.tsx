import { Check } from 'lucide-react'
import type { Habit } from '../types'

interface HabitCardProps {
  habit: Habit
  completed: boolean
  onToggle: () => void
}

export function HabitCard({ habit, completed, onToggle }: HabitCardProps) {
  return (
    <article className={`habit-card${completed ? ' is-complete' : ''}`}>
      <div className="habit-emoji" style={{ backgroundColor: `${habit.color}20` }} aria-hidden="true">
        {habit.emoji}
      </div>
      <div className="habit-copy">
        <h2>{habit.name}</h2>
        <p>{completed ? 'Nicely done for today' : 'A small step adds up'}</p>
      </div>
      <button
        className="complete-button"
        type="button"
        aria-label={`${completed ? 'Mark' : 'Complete'} ${habit.name} ${completed ? 'incomplete' : 'for today'}`}
        aria-pressed={completed}
        onClick={onToggle}
      >
        <Check size={19} strokeWidth={2.5} aria-hidden="true" />
      </button>
    </article>
  )
}
