import assert from 'node:assert/strict'
import { test } from 'node:test'

import { registerUserSchema } from '../auth.validation.js'

const validUser = {
  email: 'aman@example.com',
  password: 'test-password',
  fullName: 'Aman Gupta',
}

test('accepts valid registration data', () => {
  const result = registerUserSchema.safeParse(validUser)

  assert.equal(result.success, true)
  assert.deepEqual(result.data, validUser)
})

test('trims and normalizes email to lowercase', () => {
  const result = registerUserSchema.safeParse({
    ...validUser,
    email: '  Aman@Example.COM  ',
  })

  assert.equal(result.success, true)
  assert.equal(result.data.email, 'aman@example.com')
})

test('rejects an invalid email address', () => {
  const result = registerUserSchema.safeParse({
    ...validUser,
    email: 'invalid-email',
  })

  assert.equal(result.success, false)
})

test('rejects passwords shorter than 8 characters', () => {
  const result = registerUserSchema.safeParse({
    ...validUser,
    password: 'a'.repeat(7),
  })

  assert.equal(result.success, false)
})

test('rejects passwords longer than 128 characters', () => {
  const result = registerUserSchema.safeParse({
    ...validUser,
    password: 'a'.repeat(129),
  })

  assert.equal(result.success, false)
})

test('accepts registration without a full name', () => {
  const result = registerUserSchema.safeParse({
    email: validUser.email,
    password: validUser.password,
  })

  assert.equal(result.success, true)
  assert.equal(result.data.fullName, undefined)
})

test('rejects empty or whitespace-only full names', () => {
  for (const fullName of ['', '   ']) {
    const result = registerUserSchema.safeParse({
      ...validUser,
      fullName,
    })

    assert.equal(result.success, false)
  }
})

test('trims whitespace from the full name', () => {
  const result = registerUserSchema.safeParse({
    ...validUser,
    fullName: '  Aman Gupta  ',
  })

  assert.equal(result.success, true)
  assert.equal(result.data.fullName, 'Aman Gupta')
})

test('preserves password whitespace', () => {
  const password = '  test-password  '

  const result = registerUserSchema.safeParse({
    ...validUser,
    password,
  })

  assert.equal(result.success, true)
  assert.equal(result.data.password, password)
})
