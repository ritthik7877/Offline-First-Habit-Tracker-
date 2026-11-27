export type HabitFrequency =
  | { type: 'daily' }
  | { type: 'weekdays'; days: number[] }
  | { type: 'weekly'; target: number }

export interface Habit {
  id: string
  name: string
  emoji: string
  color: string
  frequency: HabitFrequency
  reminderTime?: string
  archived: boolean
  createdAt: number
  updatedAt: number
}

export interface Completion {
  id: string
  habitId: string
  date: string
  completedAt: number
}

export type HabitInput = Pick<Habit, 'name' | 'emoji' | 'color' | 'frequency'> & {
  reminderTime?: string
}
