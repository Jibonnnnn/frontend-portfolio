import { describe, expect, it } from 'vitest'
import { formatMonth } from './dates'

describe('formatMonth', () => {
  it('formats a DateOnly string without shifting the month', () => {
    expect(formatMonth('2024-01-15')).toBe('Jan 2024')
    expect(formatMonth('2023-12-01')).toBe('Dec 2023')
  })

  it('returns an empty string for missing values', () => {
    expect(formatMonth('')).toBe('')
    expect(formatMonth(undefined)).toBe('')
    expect(formatMonth(null)).toBe('')
  })

  it('falls back gracefully for unexpected formats', () => {
    expect(formatMonth('2024')).toBe('2024')
    expect(formatMonth('someday')).toBe('someday')
  })
})
