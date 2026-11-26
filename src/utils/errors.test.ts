import { describe, expect, it } from 'vitest'
import { errorMessage } from './errors'

describe('errorMessage', () => {
  it('returns the message of an Error', () => {
    expect(errorMessage(new Error('boom'))).toBe('boom')
    expect(errorMessage(new TypeError('bad type'))).toBe('bad type')
  })

  it('returns an empty message as is, so callers can fall back', () => {
    expect(errorMessage(new Error(''))).toBe('')
  })

  it('returns a thrown string itself', () => {
    expect(errorMessage('plain')).toBe('plain')
  })

  it('stringifies anything else', () => {
    expect(errorMessage({ code: 1 })).toBe('[object Object]')
    expect(errorMessage(42)).toBe('42')
    expect(errorMessage(null)).toBe('null')
    expect(errorMessage(undefined)).toBe('undefined')
  })
})
