import { useState, type FormEvent } from 'react'
import { X } from 'lucide-react'
import type { Habit, HabitFrequency, HabitInput } from '../types'

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S']

interface HabitFormProps {
  habit?: Habit
  onClose: () => void
  onSubmit: (input: HabitInput) => Promise<boolean>
}

export function HabitForm({ habit, onClose, onSubmit }: HabitFormProps) {
  const [name, setName] = useState(habit?.name ?? '')
  const [emoji, setEmoji] = useState(habit?.emoji ?? '🌱')
  const [color, setColor] = useState(habit?.color ?? '#78a982')
  const [frequencyType, setFrequencyType] = useState<HabitFrequency['type']>(
    habit?.frequency.type ?? 'daily',
  )
  const [days, setDays] = useState<number[]>(
    habit?.frequency.type === 'weekdays' ? habit.frequency.days : [1, 2, 3, 4, 5],
  )
  const [target, setTarget] = useState(
    habit?.frequency.type === 'weekly' ? habit.frequency.target : 3,
  )
  const [reminderTime, setReminderTime] = useState(habit?.reminderTime ?? '')
  const [saving, setSaving] = useState(false)

  const toggleDay = (day: number) => {
    setDays((selected) => selected.includes(day)
      ? selected.filter((item) => item !== day)
      : [...selected, day].sort((a, b) => a - b))
  }

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const frequency: HabitFrequency = frequencyType === 'daily'
      ? { type: 'daily' }
      : frequencyType === 'weekdays'
        ? { type: 'weekdays', days }
        : { type: 'weekly', target }
    const input: HabitInput = {
      name: name.trim(),
      emoji: emoji.trim() || '🌱',
      color,
      frequency,
      ...(reminderTime ? { reminderTime } : {}),
    }

    setSaving(true)
    const saved = await onSubmit(input)
    setSaving(false)
    if (saved) onClose()
  }

  return (
    <div className="form-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose()
    }}>
      <section
        className="habit-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="habit-form-title"
        onKeyDown={(event) => {
          if (event.key === 'Escape') onClose()
        }}
      >
        <div className="dialog-heading">
          <h2 id="habit-form-title">{habit ? 'Edit habit' : 'A new little ritual'}</h2>
          <button className="icon-button" type="button" aria-label="Close form" onClick={onClose}>
            <X size={19} aria-hidden="true" />
          </button>
        </div>
        <form onSubmit={(event) => { void submit(event) }}>
          <div className="form-fields">
            <label className="field">
              Habit name
              <input
                autoFocus
                required
                maxLength={60}
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="e.g. Read for 10 minutes"
              />
            </label>
            <div className="field-row">
              <label className="field">
                Emoji
                <input
                  value={emoji}
                  onChange={(event) => setEmoji(event.target.value)}
                  aria-label="Habit emoji"
                  maxLength={8}
                  placeholder="🌱"
                />
              </label>
              <label className="field">
                Color
                <input
                  type="color"
                  value={color}
                  onChange={(event) => setColor(event.target.value)}
                  aria-label="Habit color"
                />
              </label>
            </div>
            <label className="field">
              How often?
              <select
                value={frequencyType}
                onChange={(event) => setFrequencyType(event.target.value as HabitFrequency['type'])}
              >
                <option value="daily">Every day</option>
                <option value="weekdays">Specific days</option>
                <option value="weekly">Times per week</option>
              </select>
            </label>
            {frequencyType === 'weekdays' && (
              <fieldset className="field" style={{ border: 0, padding: 0, margin: 0 }}>
                <legend className="field" style={{ marginBottom: 8 }}>Choose days</legend>
                <div className="weekday-picker" role="group" aria-label="Days of the week">
                  {WEEKDAYS.map((day, index) => (
                    <button
                      className="weekday-button"
                      key={index}
                      type="button"
                      aria-label={['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][index]}
                      aria-pressed={days.includes(index)}
                      onClick={() => toggleDay(index)}
                    >
                      {day}
                    </button>
                  ))}
                </div>
              </fieldset>
            )}
            {frequencyType === 'weekly' && (
              <label className="field">
                Times each week
                <select value={target} onChange={(event) => setTarget(Number(event.target.value))}>
                  {[1, 2, 3, 4, 5, 6, 7].map((count) => (
                    <option key={count} value={count}>{count} {count === 1 ? 'time' : 'times'} a week</option>
                  ))}
                </select>
              </label>
            )}
            <label className="field">
              Reminder (optional)
              <input
                type="time"
                value={reminderTime}
                onChange={(event) => setReminderTime(event.target.value)}
              />
            </label>
          </div>
          <div className="form-actions">
            <button className="secondary-button" type="button" onClick={onClose}>Cancel</button>
            <button className="primary-button" type="submit" disabled={saving || (frequencyType === 'weekdays' && days.length === 0)}>
              {saving ? 'Saving…' : habit ? 'Save changes' : 'Create habit'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}
