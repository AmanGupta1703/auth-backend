import mongoose from 'mongoose'

import { ApiError } from '../../shared/errors/api-error.js'
import {
  createUser,
  findUserByEmail,
  findUserByEmailWithPassword,
} from '../users/user.repository.js'
import {
  getDummyPasswordHash,
  hashPassword,
  verifyPassword,
} from './utils/password.js'
import type { LoginUserInput, RegisterUserInput } from './auth.validation.js'

async function registerUser(user: RegisterUserInput) {
  const existingUser = await findUserByEmail(user.email)

  if (existingUser) {
    throw new ApiError('Email is already in use', 409)
  }

  const passwordHash = await hashPassword(user.password)

  try {
    const createdUser = await createUser({
      email: user.email,
      passwordHash,
      ...(user.fullName !== undefined && { fullName: user.fullName }),
    })

    return {
      id: createdUser._id.toString(),
      email: createdUser.email,
      ...(createdUser.fullName !== undefined && {
        fullName: createdUser.fullName,
      }),
    }
  } catch (error) {
    if (
      error instanceof mongoose.mongo.MongoServerError &&
      error.code === 11000 &&
      error.keyPattern &&
      'email' in error.keyPattern
    ) {
      throw new ApiError('Email is already in use', 409)
    }
    throw error
  }
}

async function loginUser(user: LoginUserInput) {
  const existingUser = await findUserByEmailWithPassword(user.email)

  const passwordHash = existingUser
    ? existingUser.password
    : await getDummyPasswordHash()

  const isPasswordCorrect = await verifyPassword(passwordHash, user.password)

  if (!isPasswordCorrect || !existingUser) {
    throw new ApiError('Invalid credentials', 401)
  }

  return {
    id: existingUser._id.toString(),
    email: existingUser.email,
    ...(existingUser.fullName !== undefined && {
      fullName: existingUser.fullName,
    }),
  }
}

export { registerUser, loginUser }
