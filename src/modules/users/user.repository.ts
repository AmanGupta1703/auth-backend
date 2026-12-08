import { User } from './user.model.js'

async function findUserByEmail(email: string) {
  return await User.findOne({ email })
}

async function createUser(user: {
  email: string
  passwordHash: string
  fullName?: string
}) {
  return await User.create({
    email: user.email,
    password: user.passwordHash,
    ...(user.fullName !== undefined && { fullName: user.fullName }),
  })
}

export { findUserByEmail, createUser }
