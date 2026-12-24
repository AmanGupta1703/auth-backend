import assert from 'node:assert/strict'
import { test } from 'node:test'
import { verify } from 'argon2'

import { hashPassword, verifyPassword } from '../utils/password.js'

test('hashPassword produces a hash that verifies against the original password', async () => {
  const password = 'example-password-for-testing'
  const hash = await hashPassword(password)

  const matches = await verify(hash, password)

  assert.equal(matches, true)
})

test('verifyPassword returns true for the correct password', async () => {
  const password = 'test-only-password'
  const hash = await hashPassword(password)

  const result = await verifyPassword(hash, password)

  assert.equal(result, true)
})

test('verifyPassword returns false for an incorrect password', async () => {
  const password = 'test-only-password'
  const hash = await hashPassword(password)

  const result = await verifyPassword(hash, 'incorrect-password')

  assert.equal(result, false)
})
