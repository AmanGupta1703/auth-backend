import express from 'express'
import helmet from 'helmet'
import cors from 'cors'
import morgan from 'morgan'

import { env } from './config/env.js'
import { notFound } from './middlewares/not-found.js'
import { errorHandler } from './middlewares/error-handler.js'
import { requestIdMiddleware } from './middlewares/request-id.js'
import { ApiResponse } from './shared/utils/api-response.js'
import authRouter from './modules/auth/auth.routes.js'

const app = express()

app.use(helmet())
app.use(
  cors({
    origin: env.CORS_ORIGIN,
    credentials: true,
  }),
)
app.use(morgan('dev'))
app.use(express.json()) // parse incoming json request bodies
app.use(express.urlencoded({ extended: true })) // parse nested objects

app.use(requestIdMiddleware)

app.get('/health', (req, res) => {
  res.status(200).json(
    new ApiResponse(
      200,
      'API is running',
      {
        status: 'healthy',
        uptime: process.uptime(),
      },
      req.requestId,
    ),
  )
})

app.use('/api/v1/auth', authRouter)

app.use(notFound)
app.use(errorHandler)

export { app }
