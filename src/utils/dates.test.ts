import { describe, expect, it } from 'vitest'
import { formatDateLabel, getLocalDateKey } from './dates'

describe('local date helpers', () => {
  it('builds a date key from the local calendar fields without UTC conversion', () => {
    const date = new Date(2026, 10, 27, 0, 15)
    expect(getLocalDateKey(date)).toBe('2026-11-27')
  })

  it('formats the date label using the active locale', () => {
    const date = new Date(2026, 10, 27, 12)
    expect(formatDateLabel(date)).toContain('27')
  })
})
