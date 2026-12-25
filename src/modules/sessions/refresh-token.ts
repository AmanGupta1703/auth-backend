import { createHash, randomBytes } from 'node:crypto'

function generateRefreshToken(): string {
  return randomBytes(32).toString('base64url')
}

function hashRefreshToken(token: string): string {
  return createHash('sha-256').update(token).digest('hex')
}

export { generateRefreshToken, hashRefreshToken }
