import { describe, expect, it } from 'vitest'
import { validateContact } from './contact'

describe('validateContact', () => {
  it('accepts a complete message', () => {
    expect(validateContact({ name: 'Ada', email: 'ada@example.com', message: 'Hello, I would like to work with you.' })).toEqual({})
  })

  it('requires a name, email and message', () => {
    const errors = validateContact({ name: '  ', email: '', message: '' })
    expect(errors.name).toBe('Enter your name.')
    expect(errors.email).toBe('Enter your email address.')
    expect(errors.message).toBe('Write a message.')
  })

  it('rejects malformed email addresses', () => {
    expect(validateContact({ name: 'Ada', email: 'not-an-email', message: 'A long enough message.' }).email).toBe(
      'Enter a valid email address, like name@example.com.',
    )
  })

  it('asks for more detail on very short messages', () => {
    expect(validateContact({ name: 'Ada', email: 'ada@example.com', message: 'Hi' }).message).toBe(
      'Add a little more detail (at least 10 characters).',
    )
  })

  it('trims input before validating', () => {
    expect(validateContact({ name: '  Ada  ', email: ' ada@example.com ', message: '   Ten chars+  ' })).toEqual({})
  })
})
