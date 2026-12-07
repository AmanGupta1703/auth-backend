import type { ErrorRequestHandler } from 'express'

import { ApiError } from '../shared/errors/api-error.js'

const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof ApiError) {
    res.status(err.statusCode).json({
      status: 'error',
      message: err.message,
    })
    return
  }

  res.status(500).json({
    status: 'error',
    message: 'Internal server error',
  })
}

export { errorHandler }
