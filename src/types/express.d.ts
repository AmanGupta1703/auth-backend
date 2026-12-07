import { type UUID } from 'node:crypto'

import 'express'

declare global {
  namespace Express {
    interface Request {
      requestId: UUID
    }
  }
}
