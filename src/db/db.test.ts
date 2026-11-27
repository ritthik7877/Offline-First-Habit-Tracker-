import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { createHabit, deleteHabit, listCompletions, listHabits, toggleCompletion } from './db'
import type { HabitInput } from '../types'

const habitInput: HabitInput = {
  name: 'Walk outside',
  emoji: '🚶',
  color: '#78a982',
  frequency: { type: 'daily' },
}

describe('local habit database', () => {
  it('creates habits locally, toggles a dated completion, and cascades deletions', async () => {
    const habit = await createHabit(habitInput)
    expect((await listHabits()).map(({ id }) => id)).toContain(habit.id)

    expect(await toggleCompletion(habit.id, '2026-11-27')).toBe(true)
    expect(await listCompletions()).toHaveLength(1)
    expect(await toggleCompletion(habit.id, '2026-11-27')).toBe(false)
    expect(await listCompletions()).toHaveLength(0)

    await toggleCompletion(habit.id, '2026-11-27')
    await deleteHabit(habit.id)
    expect((await listHabits()).some(({ id }) => id === habit.id)).toBe(false)
    expect(await listCompletions()).toHaveLength(0)
  })
})
