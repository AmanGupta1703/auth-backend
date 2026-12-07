import express from 'express'
import helmet from 'helmet'
import cors from 'cors'
import morgan from 'morgan'

import { env } from './config/env.js'
import { notFound } from './middlewares/not-found.js'
import { errorHandler } from './middlewares/error-handler.js'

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

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', message: 'API is running' })
})

app.use(notFound)
app.use(errorHandler)

export { app }
