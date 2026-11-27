import { openDB, type DBSchema, type IDBPDatabase } from 'idb'
import type { Completion, Habit, HabitInput } from '../types'

interface HabitTrackerDB extends DBSchema {
  habits: {
    key: string
    value: Habit
    indexes: { 'by-created-at': number }
  }
  completions: {
    key: string
    value: Completion
    indexes: {
      'by-habit-and-date': [string, string]
      'by-date': string
    }
  }
}

const DATABASE_NAME = 'daymark-habit-tracker'
const DATABASE_VERSION = 1
let databasePromise: Promise<IDBPDatabase<HabitTrackerDB>> | undefined

function getDatabase(): Promise<IDBPDatabase<HabitTrackerDB>> {
  databasePromise ??= openDB<HabitTrackerDB>(DATABASE_NAME, DATABASE_VERSION, {
    upgrade(database) {
      const habits = database.createObjectStore('habits', { keyPath: 'id' })
      habits.createIndex('by-created-at', 'createdAt')

      const completions = database.createObjectStore('completions', { keyPath: 'id' })
      completions.createIndex('by-habit-and-date', ['habitId', 'date'], { unique: true })
      completions.createIndex('by-date', 'date')
    },
  })

  return databasePromise
}

export async function listHabits(): Promise<Habit[]> {
  const database = await getDatabase()
  return database.getAllFromIndex('habits', 'by-created-at')
}

export async function listCompletions(): Promise<Completion[]> {
  const database = await getDatabase()
  return database.getAll('completions')
}

export async function createHabit(input: HabitInput): Promise<Habit> {
  const database = await getDatabase()
  const now = Date.now()
  const habit: Habit = {
    ...input,
    id: crypto.randomUUID(),
    archived: false,
    createdAt: now,
    updatedAt: now,
  }
  await database.add('habits', habit)
  return habit
}

export async function updateHabit(id: string, input: HabitInput): Promise<Habit> {
  const database = await getDatabase()
  const transaction = database.transaction('habits', 'readwrite')
  const existing = await transaction.store.get(id)
  if (!existing) {
    transaction.abort()
    throw new Error('This habit no longer exists.')
  }

  const updated: Habit = { ...existing, ...input, updatedAt: Date.now() }
  await transaction.store.put(updated)
  await transaction.done
  return updated
}

export async function setHabitArchived(id: string, archived: boolean): Promise<void> {
  const database = await getDatabase()
  const transaction = database.transaction('habits', 'readwrite')
  const habit = await transaction.store.get(id)
  if (!habit) {
    transaction.abort()
    throw new Error('This habit no longer exists.')
  }

  await transaction.store.put({ ...habit, archived, updatedAt: Date.now() })
  await transaction.done
}

export async function deleteHabit(id: string): Promise<void> {
  const database = await getDatabase()
  const transaction = database.transaction(['habits', 'completions'], 'readwrite')
  await transaction.objectStore('habits').delete(id)

  const completions = transaction.objectStore('completions')
  const index = completions.index('by-habit-and-date')
  let cursor = await index.openCursor(IDBKeyRange.bound([id, ''], [id, '\uffff']))
  while (cursor) {
    await cursor.delete()
    cursor = await cursor.continue()
  }
  await transaction.done
}

export async function toggleCompletion(habitId: string, date: string): Promise<boolean> {
  const database = await getDatabase()
  const transaction = database.transaction('completions', 'readwrite')
  const store = transaction.store
  const id = `${habitId}:${date}`
  const existing = await store.get(id)

  if (existing) {
    await store.delete(id)
    await transaction.done
    return false
  }

  await store.add({ id, habitId, date, completedAt: Date.now() })
  await transaction.done
  return true
}
