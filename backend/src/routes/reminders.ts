import { randomUUID } from 'node:crypto'
import { Router } from 'express'
import { z } from 'zod'
import { reminders } from '../data/plants.js'

export const remindersRouter = Router()
const reminderSchema = z.object({ plantId: z.string(), title: z.string(), daysFromNow: z.number().int().min(1).max(365) })

remindersRouter.get('/', (_request, response) => response.json(reminders))
remindersRouter.post('/', (request, response, next) => {
  try {
    const input = reminderSchema.parse(request.body)
    const scheduledFor = new Date(Date.now() + input.daysFromNow * 86_400_000).toISOString()
    const reminder = { id: randomUUID(), plantId: input.plantId, title: input.title, scheduledFor }
    reminders.push(reminder)
    response.status(201).json(reminder)
  } catch (error) { next(error) }
})
