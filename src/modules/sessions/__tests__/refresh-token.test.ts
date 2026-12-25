import assert from 'node:assert/strict'
import { test } from 'node:test'

import { generateRefreshToken, hashRefreshToken } from '../refresh-token.js'

test('generateRefreshToken encodes 32 bytes as 43 Base64URL characters', () => {
  const token = generateRefreshToken()

  assert.match(token, /^[A-Za-z0-9_-]{43}$/)
  const bytes = Buffer.from(token, 'base64url')
  assert.equal(bytes.length, 32)
  assert.equal(bytes.toString('base64url'), token)
})

test('generateRefreshToken returns different tokens on consecutive calls', () => {
  const firstToken = generateRefreshToken()
  const secondToken = generateRefreshToken()

  assert.notEqual(firstToken, secondToken)
})

test('hashRefreshToken returns the SHA-256 digest as 64 hexadecimal characters', () => {
  // A known SHA-256 result checks the algorithm as well as the format.
  const hash = hashRefreshToken('abc')

  assert.match(hash, /^[0-9a-f]{64}$/)
  assert.equal(
    hash,
    'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
  )
})

test('hashRefreshToken returns the same hash for the same token', () => {
  const token = generateRefreshToken()

  const firstHash = hashRefreshToken(token)
  const secondHash = hashRefreshToken(token)

  assert.equal(firstHash, secondHash)
})

test('hashRefreshToken distinguishes tokens that differ only in case', () => {
  const firstHash = hashRefreshToken('A'.repeat(43))
  const secondHash = hashRefreshToken('a' + 'A'.repeat(42))

  assert.notEqual(firstHash, secondHash)
})
