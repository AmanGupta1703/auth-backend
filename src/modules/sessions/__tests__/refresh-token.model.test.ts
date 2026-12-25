import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Error as MongooseError, Types } from 'mongoose'

import { RefreshToken } from '../refresh-token.model.js'

function validRefreshTokenData() {
  const day = 24 * 60 * 60 * 1000
  const expiresAt = new Date(Date.now() + 7 * day)
  const purgeAt = new Date(expiresAt.getTime() + 30 * day)

  return {
    sessionId: new Types.ObjectId(),
    refreshTokenHash: 'a'.repeat(64),
    expiresAt,
    purgeAt,
  }
}

// Each iteration registers a separate test for one required field.
for (const field of ['sessionId', 'refreshTokenHash', 'expiresAt', 'purgeAt']) {
  test(`a refresh token requires ${field}`, async () => {
    const token = new RefreshToken(validRefreshTokenData())
    token.set(field, undefined)

    await assert.rejects(token.validate(), (error: unknown) => {
      assert.ok(error instanceof MongooseError.ValidationError)
      assert.deepEqual(Object.keys(error.errors), [field])
      assert.equal(error.errors[field]?.kind, 'required')
      return true
    })
  })
}

test('usedAt defaults to null for a new refresh token', async () => {
  const token = new RefreshToken(validRefreshTokenData())

  await token.validate()
  assert.equal(token.usedAt, null)
})

test('the schema excludes refreshTokenHash from queries by default', () => {
  const hashPath = RefreshToken.schema.path('refreshTokenHash')

  assert.equal(hashPath.options.select, false)
})

test('the schema declares a unique index on refreshTokenHash', () => {
  const hashIndex = RefreshToken.schema
    .indexes()
    .find(
      ([fields, options]) =>
        'refreshTokenHash' in fields && options.unique === true,
    )

  assert.ok(hashIndex)
  const [fields] = hashIndex
  assert.deepEqual(fields, { refreshTokenHash: 1 })
})

test('the only refresh token TTL index uses purgeAt with a zero-second delay', () => {
  const ttlIndexes = RefreshToken.schema
    .indexes()
    .filter(([, options]) => options.expireAfterSeconds !== undefined)

  assert.equal(ttlIndexes.length, 1)
  const [index] = ttlIndexes
  assert.ok(index)

  const [fields, options] = index
  assert.deepEqual(fields, { purgeAt: 1 })
  assert.equal(options.expireAfterSeconds, 0)
})
