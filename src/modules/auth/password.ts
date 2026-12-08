import { hash } from 'argon2'

function hashPassword(password: string): Promise<string> {
  return hash(password)
}

export { hashPassword }
