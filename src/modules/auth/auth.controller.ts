import type { RequestHandler } from 'express'

import { registerUserSchema } from './auth.validation.js'
import { registerUser } from './auth.service.js'
import { ApiError } from '../../shared/errors/api-error.js'
import { ApiResponse } from '../../shared/utils/api-response.js'

const registerUserController: RequestHandler = async function (req, res) {
  const validationResult = registerUserSchema.safeParse(req.body)

  if (!validationResult.success) {
    throw new ApiError(
      'Invalid registration data',
      400,
      true,
      validationResult.error.issues,
    )
  }

  const user = await registerUser(validationResult.data)

  return res
    .status(201)
    .json(
      new ApiResponse(201, 'User registered successfully', user, req.requestId),
    )
}

export { registerUserController }
