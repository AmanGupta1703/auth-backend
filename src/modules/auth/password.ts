import { hash, verify } from 'argon2'

function hashPassword(password: string): Promise<string> {
  return hash(password)
}

function verifyPassword(
  passwordHash: string,
  password: string,
): Promise<boolean> {
  return verify(passwordHash, password)
}

export { hashPassword, verifyPassword }
