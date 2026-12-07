import type { RequestHandler } from 'express'
import { z } from 'zod'
import { analyzePlantHealth } from '../services/diagnosisService.js'

const scanSchema = z.object({
  plantId: z.string().min(1),
  photoCount: z.number().int().min(1).max(5),
  context: z.object({
    lastWatered: z.string(),
    light: z.string(),
    soil: z.string(),
    recentChanges: z.string(),
  }),
})

export const analyzeScan: RequestHandler = async (request, response, next) => {
  try {
    const input = scanSchema.parse(request.body)
    await new Promise(resolve => setTimeout(resolve, 900))
    response.status(201).json(analyzePlantHealth(input.photoCount, input.context))
  } catch (error) {
    next(error)
  }
}
