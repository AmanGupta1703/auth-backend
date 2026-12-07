import type { ErrorRequestHandler } from 'express'

import { ApiError } from '../shared/errors/api-error.js'

const errorHandler: ErrorRequestHandler = (err, req, res, _next) => {
  if (err instanceof ApiError) {
    res.status(err.statusCode).json({
      success: false,
      statusCode: err.statusCode,
      message: err.message,
      meta: {
        timestamp: new Date().toISOString(),
        requestId: req.requestId,
      },
    })
    return
  }

  res.status(500).json({
    success: false,
    statusCode: 500,
    message: 'Internal server error',
    meta: {
      timestamp: new Date().toISOString(),
      requestId: req.requestId,
    },
  })
}

export { errorHandler }
