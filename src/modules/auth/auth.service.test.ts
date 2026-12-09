import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { after, before, test } from 'node:test'

import { verify } from 'argon2'
import mongoose from 'mongoose'

import { User } from '../users/user.model.js'
import { registerUser } from './auth.service.js'
import { ApiError } from '../../shared/errors/api-error.js'

before(async () => {
  await mongoose.connect(
    'mongodb+srv://development-auth:MmctgqQDwPHh9Sxl@cluster0.uxzxsjq.mongodb.net',
  )
})

after(async () => {
  await mongoose.disconnect()
})

test('registration saves the user and returns only public fields', async (t) => {
  const email = `Aman-${randomUUID()}@Example.COM`
  const password = 'test-only-password'
  const fullName = 'Aman'
  const normalizedEmail = email.toLowerCase()

  t.after(async () => {
    await User.deleteOne({ email: normalizedEmail })
  })

  const result = await registerUser({ email, password, fullName })

  const savedUser = await User.findOne({ email: normalizedEmail }).select(
    '+password',
  )
  assert.ok(savedUser, 'Expected registration to save a user')
  assert.equal(savedUser.fullName, fullName)
  assert.equal(await verify(savedUser.password, password), true)

  assert.deepEqual(result, {
    id: savedUser._id.toString(),
    email: normalizedEmail,
    fullName,
  })
})

test('registering the same email twice rejects with 409 and leaves one user', async (t) => {
  const email = `duplicate-${randomUUID()}@example.com`
  const input = { email, password: 'test-only-password' }

  t.after(async () => {
    await User.deleteMany({ email })
  })

  await registerUser(input)

  await assert.rejects(registerUser(input), (error: unknown) => {
    assert.ok(error instanceof ApiError)
    assert.equal(error.statusCode, 409)
    return true
  })

  assert.equal(await User.countDocuments({ email }), 1)
})

test('concurrent registrations for the same email create one user and reject one with 409', async (t) => {
  const email = `concurrent-${randomUUID()}@example.com`
  const input = { email, password: 'test-only-password' }

  t.after(async () => {
    await User.deleteMany({ email })
  })

  const results = await Promise.allSettled([
    registerUser(input),
    registerUser(input),
  ])

  const successes = results.filter((result) => result.status === 'fulfilled')
  const failure = results.find((result) => result.status === 'rejected')

  assert.equal(successes.length, 1)
  assert.ok(failure, 'Expected one registration to fail')
  assert.ok(failure.reason instanceof ApiError)
  assert.equal(failure.reason.statusCode, 409)
  assert.equal(failure.reason.message, 'Email is already in use')
  assert.equal(await User.countDocuments({ email }), 1)
})
