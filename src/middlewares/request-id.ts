import { randomUUID } from 'node:crypto'

import type { Request, Response, NextFunction } from 'express'

function requestIdMiddleware(req: Request, res: Response, next: NextFunction) {
  const requestId = randomUUID()
  req.requestId = requestId
  next()
}

export { requestIdMiddleware }
