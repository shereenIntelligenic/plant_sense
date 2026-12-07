import { Router } from 'express'
import { analyzeScan } from '../controllers/scanController.js'

export const scansRouter = Router()
scansRouter.post('/analyze', analyzeScan)
