import { useState } from 'react'
import { Archive, ArchiveRestore, Pencil, Plus, Sprout, Trash2 } from 'lucide-react'
import { HabitForm } from '../components/HabitForm'
import type { Habit, HabitInput } from '../types'

interface HabitsProps {
  habits: Habit[]
  loading: boolean
  error: string | null
  onCreate: (input: HabitInput) => Promise<boolean>
  onUpdate: (id: string, input: HabitInput) => Promise<boolean>
  onArchive: (id: string, archived: boolean) => Promise<boolean>
  onDelete: (id: string) => Promise<boolean>
}

function frequencyLabel(habit: Habit): string {
  if (habit.frequency.type === 'daily') return 'Every day'
  if (habit.frequency.type === 'weekly') {
    return `${habit.frequency.target} ${habit.frequency.target === 1 ? 'time' : 'times'} a week`
  }
  const labels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  return habit.frequency.days.map((day) => labels[day]).join(' · ')
}

export function Habits({ habits, loading, error, onCreate, onUpdate, onArchive, onDelete }: HabitsProps) {
  const [showArchived, setShowArchived] = useState(false)
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null)
  const [creating, setCreating] = useState(false)
  const displayedHabits = habits.filter((habit) => habit.archived === showArchived)

  const confirmDelete = (habit: Habit) => {
    if (window.confirm(`Permanently delete "${habit.name}" and its completion history?`)) {
      void onDelete(habit.id)
    }
  }

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">Build a rhythm that feels like yours</p>
          <h1>Your habits</h1>
          <p className="date-label">Small steps, kept close.</p>
        </div>
        <button className="primary-button" type="button" onClick={() => setCreating(true)}>
          <Plus size={17} aria-hidden="true" />
          Add habit
        </button>
      </div>

      {error && <div className="error-banner" role="alert">{error}</div>}

      <div className="section-heading">
        <h2>{showArchived ? 'Archived' : 'Active habits'}</h2>
        <button className="text-button" type="button" onClick={() => setShowArchived((value) => !value)}>
          {showArchived ? 'View active habits' : 'View archived'}
        </button>
      </div>

      {loading ? (
        <div className="empty-state" role="status">Loading your habits…</div>
      ) : displayedHabits.length === 0 ? (
        <div className="empty-state">
          <Sprout className="empty-icon" size={25} aria-hidden="true" />
          <h2>{showArchived ? 'Nothing archived yet' : 'Your habit list is still growing'}</h2>
          <p>{showArchived ? 'Habits you archive will be kept here.' : 'Add a habit you want to make a little more room for.'}</p>
          {!showArchived && (
            <button className="secondary-button" type="button" onClick={() => setCreating(true)}>
              <Plus size={15} aria-hidden="true" /> Add a habit
            </button>
          )}
        </div>
      ) : (
        <div className="habit-list">
          {displayedHabits.map((habit) => (
            <article className="manage-card" key={habit.id}>
              <div className="habit-emoji" style={{ backgroundColor: `${habit.color}20` }} aria-hidden="true">
                {habit.emoji}
              </div>
              <div className="habit-copy">
                <h2>{habit.name}</h2>
                <p>{frequencyLabel(habit)}{habit.reminderTime ? ` · ${habit.reminderTime}` : ''}</p>
              </div>
              <div className="manage-actions">
                {!habit.archived && (
                  <button className="icon-button" type="button" aria-label={`Edit ${habit.name}`} onClick={() => setEditingHabit(habit)}>
                    <Pencil size={17} aria-hidden="true" />
                  </button>
                )}
                <button
                  className="icon-button"
                  type="button"
                  aria-label={`${habit.archived ? 'Restore' : 'Archive'} ${habit.name}`}
                  onClick={() => { void onArchive(habit.id, !habit.archived) }}
                >
                  {habit.archived
                    ? <ArchiveRestore size={18} aria-hidden="true" />
                    : <Archive size={17} aria-hidden="true" />}
                </button>
                <button className="icon-button" type="button" aria-label={`Delete ${habit.name}`} onClick={() => confirmDelete(habit)}>
                  <Trash2 size={17} aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {(creating || editingHabit) && (
        <HabitForm
          habit={editingHabit ?? undefined}
          onClose={() => {
            setCreating(false)
            setEditingHabit(null)
          }}
          onSubmit={(input) => editingHabit
            ? onUpdate(editingHabit.id, input)
            : onCreate(input)}
        />
      )}
    </>
  )
}
