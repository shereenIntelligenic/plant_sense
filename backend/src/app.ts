import cors from 'cors'
import express, { type ErrorRequestHandler } from 'express'
import helmet from 'helmet'
import { ZodError } from 'zod'
import { requireUser } from './middleware/auth.js'
import { plantsRouter } from './routes/plants.js'
import { recordsRouter } from './routes/records.js'
import { remindersRouter } from './routes/reminders.js'
import { scansRouter } from './routes/scans.js'

export const app = express()
app.use(helmet())
app.use(cors({ origin: process.env.FRONTEND_URL ?? 'http://localhost:5173' }))
app.use(express.json({ limit: '35mb' }))

app.get('/api/health', (_request, response) => response.json({ status: 'ok', service: 'plantsense-api', timestamp: new Date().toISOString() }))
app.use('/api', requireUser)
app.use('/api/plants', plantsRouter)
app.use('/api/scans', scansRouter)
app.use('/api/reminders', remindersRouter)
app.use('/api', recordsRouter)

app.use((_request, response) => response.status(404).json({ message: 'Route not found' }))
const errorHandler: ErrorRequestHandler = (error, _request, response, _next) => {
  if (error instanceof ZodError) {
    response.status(400).json({ message: 'Invalid request', issues: error.issues })
    return
  }
  if (error instanceof Error && error.message.startsWith('IMAGE_UNUSABLE:')) {
    response.status(422).json({ message: error.message.replace('IMAGE_UNUSABLE: ', '') })
    return
  }
  console.error(error)
  response.status(500).json({ message: 'Unexpected server error' })
}
app.use(errorHandler)
