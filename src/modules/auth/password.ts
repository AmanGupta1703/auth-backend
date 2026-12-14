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

let dummyPasswordHash: Promise<string> | undefined
function getDummyPasswordHash(): Promise<string> {
  if (!dummyPasswordHash) {
    dummyPasswordHash = hashPassword('dummy-password-hash').catch((error) => {
      dummyPasswordHash = undefined
      throw error
    })
  }
  return dummyPasswordHash
}

export { hashPassword, verifyPassword, getDummyPasswordHash }
