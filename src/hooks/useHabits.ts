import { useCallback, useEffect, useState } from 'react'
import {
  createHabit as saveNewHabit,
  deleteHabit as removeHabit,
  listCompletions,
  listHabits,
  setHabitArchived,
  toggleCompletion as toggleStoredCompletion,
  updateHabit as saveUpdatedHabit,
} from '../db/db'
import type { Completion, Habit, HabitInput } from '../types'

interface UseHabitsResult {
  habits: Habit[]
  completions: Completion[]
  loading: boolean
  error: string | null
  createHabit: (input: HabitInput) => Promise<boolean>
  updateHabit: (id: string, input: HabitInput) => Promise<boolean>
  archiveHabit: (id: string, archived: boolean) => Promise<boolean>
  deleteHabit: (id: string) => Promise<boolean>
  toggleCompletion: (habitId: string, date: string) => Promise<boolean>
}

export function useHabits(): UseHabitsResult {
  const [habits, setHabits] = useState<Habit[]>([])
  const [completions, setCompletions] = useState<Completion[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    try {
      const [nextHabits, nextCompletions] = await Promise.all([listHabits(), listCompletions()])
      setHabits(nextHabits)
      setCompletions(nextCompletions)
      setError(null)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not load your saved habits.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    void Promise.all([listHabits(), listCompletions()])
      .then(([nextHabits, nextCompletions]) => {
        if (!active) return
        setHabits(nextHabits)
        setCompletions(nextCompletions)
        setError(null)
      })
      .catch((caught: unknown) => {
        if (active) {
          setError(caught instanceof Error ? caught.message : 'Could not load your saved habits.')
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => { active = false }
  }, [])

  const runMutation = useCallback(async (mutation: () => Promise<void>): Promise<boolean> => {
    try {
      setError(null)
      await mutation()
      await refresh()
      return true
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not save your change.')
      return false
    }
  }, [refresh])

  const create = useCallback(
    (input: HabitInput) => runMutation(async () => { await saveNewHabit(input) }),
    [runMutation],
  )
  const update = useCallback(
    (id: string, input: HabitInput) => runMutation(async () => { await saveUpdatedHabit(id, input) }),
    [runMutation],
  )
  const archive = useCallback(
    (id: string, archived: boolean) => runMutation(() => setHabitArchived(id, archived)),
    [runMutation],
  )
  const remove = useCallback(
    (id: string) => runMutation(() => removeHabit(id)),
    [runMutation],
  )
  const toggle = useCallback(
    (habitId: string, date: string) => runMutation(async () => {
      await toggleStoredCompletion(habitId, date)
    }),
    [runMutation],
  )

  return {
    habits,
    completions,
    loading,
    error,
    createHabit: create,
    updateHabit: update,
    archiveHabit: archive,
    deleteHabit: remove,
    toggleCompletion: toggle,
  }
}
