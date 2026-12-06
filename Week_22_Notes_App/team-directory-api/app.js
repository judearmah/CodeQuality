import express from 'express'
import cors from 'cors'
import mongoose from 'mongoose'
import authRouter from './routes/auth.js'
import peopleRouter from './routes/people.js'
import departmentsRouter from './routes/departments.js'
import { logger } from './middleware/logger.js'
import { requireDb } from './middleware/requireDb.js'
import { requireNonEmptyBody } from './middleware/requireNonEmptyBody.js'
import { notFound, errorHandler } from './middleware/errorHandlers.js'

const app = express()
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173'

app.use(
  cors({ origin: CLIENT_URL }),
  logger,
  express.json(),
  requireNonEmptyBody
)

app.get('/health', (_req, res) => {
  const readyState = mongoose.connection.readyState
  const isConnected = readyState === 1
  res.status(isConnected ? 200 : 503).json({
    status: isConnected ? 'ok' : 'error',
    db: isConnected ? 'connected' : 'disconnected',
    readyState,
  })
})
app.use(requireDb)
app.use('/auth', authRouter)
app.use('/people', peopleRouter)
app.use('/departments', departmentsRouter)

app.use(notFound, errorHandler)

export default app
