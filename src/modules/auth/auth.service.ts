import { ApiError } from '../../shared/errors/api-error.js'
import { createUser, findUserByEmail } from '../users/user.repository.js'
import { hashPassword } from './password.js'

interface RegisterUserInput {
  email: string
  password: string
  fullName?: string
}

async function registerUser(user: RegisterUserInput) {
  const existingUser = await findUserByEmail(user.email)

  if (existingUser) {
    throw new ApiError('Email is already in use', 409)
  }

  const passwordHash = await hashPassword(user.password)

  const createdUser = await createUser({
    email: user.email,
    passwordHash,
    ...(user.fullName !== undefined && { fullName: user.fullName }),
  })

  return {
    id: createdUser._id.toString(),
    email: createdUser.email,
    ...(createdUser.fullName !== undefined && { fullName: user.fullName }),
  }
}

export { registerUser }
