import { randomUUID } from 'node:crypto'
import type { RequestHandler } from 'express'
import { z } from 'zod'
import { userIdOf } from '../middleware/auth.js'
import { getUserData, updateUserData } from '../data/store.js'
import { analyzePlantHealth, compareDiagnoses } from '../services/diagnosisService.js'
import type { Scan, ScanImageInput } from '../types/index.js'

const metrics = z.object({ brightness: z.number().min(0).max(255), contrast: z.number().min(0).max(255), sharpness: z.number().min(0), greenRatio: z.number().min(0).max(1), yellowRatio: z.number().min(0).max(1), brownRatio: z.number().min(0).max(1), darkSpotRatio: z.number().min(0).max(1), width: z.number().int().positive(), height: z.number().int().positive() })
export const imageSchema = z.object({ id: z.string().min(1), area: z.enum(['overview', 'leaf-top', 'leaf-underside', 'stem', 'soil']), dataUrl: z.string().max(7_000_000).refine(value => /^data:image\/(jpeg|png|webp);base64,/.test(value), 'Only JPEG, PNG, and WebP images are supported.'), mimeType: z.enum(['image/jpeg', 'image/png', 'image/webp']), size: z.number().int().positive().max(5_000_000), metrics, warnings: z.array(z.string()).max(8), warningOverride: z.boolean() })
const contextSchema = z.object({ lastWatered: z.string(), light: z.string(), soil: z.string(), drainage: z.string(), location: z.string(), recentChanges: z.string(), humidity: z.number().min(0).max(100).nullable().optional(), temperature: z.number().min(-50).max(70).nullable().optional(), source: z.enum(['user', 'device', 'vision-model', 'inferred']).optional() })
const scanSchema = z.object({ plantId: z.string().min(1), images: z.array(imageSchema).min(1).max(5), context: contextSchema, confirmedSpecies: z.string().min(1), parentScanId: z.string().optional() })

export const analyzeScan: RequestHandler = (request, response, next) => {
  try {
    const ownerId = userIdOf(request)
    const input = scanSchema.parse(request.body)
    const data = getUserData(ownerId)
    const plant = data.plants.find(item => item.id === input.plantId)
    if (!plant) { response.status(404).json({ message: 'Plant not found for this user.' }); return }
    const blocked = input.images.find(image => image.warnings.length && !image.warningOverride && (image.metrics.brightness < 35 || image.metrics.sharpness < 3))
    if (blocked) { response.status(422).json({ message: 'Resolve or explicitly override the image-quality warning before analysis.', imageId: blocked.id }); return }
    const diagnosis = analyzePlantHealth(input.images as ScanImageInput[], input.context, plant.name, input.confirmedSpecies)
    const previousCare = data.careActions.filter(action => action.plantId === plant.id && action.completedAt).slice(-5)
    if (previousCare.length) {
      diagnosis.contextInfluences.push(`${previousCare.length} completed care action(s) were retained as prior context.`)
      for (const recommendation of diagnosis.recommendations) if (previousCare.some(action => /water/i.test(action.title) && recommendation.category === 'water')) recommendation.contraindications.push('A recent watering action is recorded; verify current soil moisture before repeating it.')
    }
    const baseline = plant.baselineScanId ? data.scans.find(scan => scan.id === plant.baselineScanId) : undefined
    if (baseline) diagnosis.baselineComparison = { baselineScanId: baseline.id, ...compareDiagnoses(baseline.diagnosis, diagnosis) }
    const now = new Date().toISOString()
    const previous = data.scans.filter(scan => scan.plantId === plant.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0]
    const scan: Scan = { id: diagnosis.id, ownerId, plantId: plant.id, parentScanId: input.parentScanId ?? previous?.id, images: input.images.map(image => ({ ...(image as ScanImageInput), createdAt: now })), context: input.context, diagnosis, confirmedSpecies: input.confirmedSpecies, createdAt: now }
    updateUserData(ownerId, user => { user.scans.push(scan); plant.species = diagnosis.species; plant.status = diagnosis.severity === 'none' ? 'Stable' : 'Monitoring'; plant.health = Math.max(20, 100 - ({ none: 0, low: 12, moderate: 30, high: 55 })[diagnosis.severity]); for (const [kind, value, unit] of [['light', input.context.light], ['water', input.context.lastWatered], ['soil', input.context.soil], ['temperature', input.context.temperature, '°C'], ['humidity', input.context.humidity, '%']] as const) if (value !== null && value !== undefined && value !== '') user.readings.push({ id: randomUUID(), ownerId, plantId: plant.id, kind, value, unit, source: input.context.source ?? 'user', recordedAt: now }) })
    response.status(201).json(scan)
  } catch (error) { next(error) }
}
