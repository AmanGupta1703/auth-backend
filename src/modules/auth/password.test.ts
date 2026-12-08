import assert from 'node:assert/strict'
import { test } from 'node:test'
import { verify } from 'argon2'

import { hashPassword } from './password.js'

test('hashPassword produces a hash that verifies against the original password', async () => {
  const password = 'example-password-for-testing'
  const hash = await hashPassword(password)

  const matches = await verify(hash, password)

  assert.equal(matches, true)
})
