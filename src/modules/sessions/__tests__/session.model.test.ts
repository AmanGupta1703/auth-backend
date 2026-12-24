import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Error as MongooseError, Types } from 'mongoose'

import { Session } from '../session.model.js'

function validSessionData() {
  const day = 24 * 60 * 60 * 1000
  const expiresAt = new Date(Date.now() + 7 * day)
  const purgeAt = new Date(expiresAt.getTime() + 30 * day)

  return { userId: new Types.ObjectId(), expiresAt, purgeAt }
}

// Each iteration registers a separate test for one required field.
for (const field of ['userId', 'expiresAt', 'purgeAt']) {
  test(`a session requires ${field}`, async () => {
    const session = new Session(validSessionData())
    session.set(field, undefined)

    await assert.rejects(session.validate(), (error: unknown) => {
      assert.ok(error instanceof MongooseError.ValidationError)
      assert.deepEqual(Object.keys(error.errors), [field])
      assert.equal(error.errors[field]?.kind, 'required')
      return true
    })
  })
}

test('revokedAt defaults to null for a new session', () => {
  const session = new Session(validSessionData())

  assert.equal(session.revokedAt, null)
})

test('a session is valid without a device', async () => {
  const session = new Session(validSessionData())

  await session.validate()
  assert.equal(session.device, undefined)
})

test('a session trims whitespace around the device name', () => {
  const session = new Session({
    ...validSessionData(),
    device: '  Chrome on Windows  ',
  })

  assert.equal(session.device, 'Chrome on Windows')
})

test('the only TTL index uses purgeAt with a zero-second delay', () => {
  const ttlIndexes = Session.schema
    .indexes()
    .filter(([, options]) => options.expireAfterSeconds !== undefined)

  assert.equal(ttlIndexes.length, 1)
  const [index] = ttlIndexes
  assert.ok(index)

  const [fields, options] = index
  assert.deepEqual(fields, { purgeAt: 1 })
  assert.equal(options.expireAfterSeconds, 0)
})
