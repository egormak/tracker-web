import { describe, expect, it } from 'vitest'
import { formatClock, formatMinutes, formatTimeOfDay, pluralPositions } from './format'

describe('formatMinutes', () => {
  it('keeps minutes under an hour', () => {
    expect(formatMinutes(0)).toBe('0м')
    expect(formatMinutes(45)).toBe('45м')
    expect(formatMinutes(59)).toBe('59м')
  })

  it('shows whole hours without minutes', () => {
    expect(formatMinutes(60)).toBe('1ч')
    expect(formatMinutes(120)).toBe('2ч')
  })

  it('shows hours and minutes', () => {
    expect(formatMinutes(90)).toBe('1ч 30м')
    expect(formatMinutes(61)).toBe('1ч 1м')
  })
})

describe('formatClock', () => {
  it('pads minutes and seconds', () => {
    expect(formatClock(0)).toBe('00:00')
    expect(formatClock(65)).toBe('01:05')
    expect(formatClock(3599)).toBe('59:59')
  })

  it('adds hours only when there are any', () => {
    expect(formatClock(3600)).toBe('1:00:00')
    expect(formatClock(3661)).toBe('1:01:01')
  })

  it('prefixes a negative (overtime) value with a minus', () => {
    expect(formatClock(-30)).toBe('-00:30')
    expect(formatClock(-3700)).toBe('-1:01:40')
  })
})

describe('formatTimeOfDay', () => {
  it('formats seconds from midnight as HH:MM', () => {
    expect(formatTimeOfDay(0)).toBe('00:00')
    expect(formatTimeOfDay(9 * 3600 + 5 * 60 + 59)).toBe('09:05')
    expect(formatTimeOfDay(86399)).toBe('23:59')
  })

  it('wraps past 24 h', () => {
    expect(formatTimeOfDay(86400)).toBe('00:00')
    expect(formatTimeOfDay(25 * 3600 + 30 * 60)).toBe('01:30')
  })
})

describe('pluralPositions', () => {
  it.each([
    [1, 'позиция'],
    [2, 'позиции'],
    [4, 'позиции'],
    [5, 'позиций'],
    [0, 'позиций'],
    [11, 'позиций'],
    [12, 'позиций'],
    [14, 'позиций'],
    [21, 'позиция'],
    [22, 'позиции'],
    [111, 'позиций'],
  ])('%i → %s', (n, word) => {
    expect(pluralPositions(n)).toBe(word)
  })
})
