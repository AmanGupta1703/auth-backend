import assert from 'node:assert/strict'
import { test } from 'node:test'

import type { Request, Response } from 'express'

import { ApiError } from '../../../shared/errors/api-error.js'
import { registerUserController } from '../auth.controller.js'

test('registration controller rejects a request with a missing password', async () => {
  const req = { body: { email: 'aman@example.com' } } as Request
  const res = {} as Response

  await assert.rejects(
    async () => {
      await registerUserController(req, res, () => {})
    },
    (error: unknown) => {
      assert.ok(error instanceof ApiError)
      assert.equal(error.statusCode, 400)
      assert.equal(error.message, 'Invalid registration data')
      return true
    },
  )
})
