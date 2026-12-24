import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Error as MongooseError } from 'mongoose'

import { User } from '../user.model.js'

test('a user must have an email', async () => {
  const user = new User({ password: 'test-only-password' })

  await assert.rejects(user.validate(), (error: unknown) => {
    assert.ok(error instanceof MongooseError.ValidationError)
    const emailError = error.errors.email
    assert.ok(emailError)
    assert.equal(emailError.kind, 'required')
    return true
  })
})

test('User converts a mixed-case email to lowercase', () => {
  const user = new User({
    email: 'Aman@Example.COM',
    password: 'test-only-value',
  })

  assert.equal(user.email, 'aman@example.com')
})

test('a user must have a password', async () => {
  const user = new User({ email: 'aman@example.com' })

  await assert.rejects(user.validate(), (error: unknown) => {
    assert.ok(error instanceof MongooseError.ValidationError)
    const passwordError = error.errors.password
    assert.ok(passwordError)
    assert.equal(passwordError.kind, 'required')
    return true
  })
})
