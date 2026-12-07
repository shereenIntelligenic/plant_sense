import { Router } from 'express'
import { plants } from '../data/plants.js'

export const plantsRouter = Router()
plantsRouter.get('/', (_request, response) => response.json(plants))
plantsRouter.get('/:id', (request, response) => {
  const plant = plants.find(item => item.id === request.params.id)
  if (!plant) return response.status(404).json({ message: 'Plant not found' })
  response.json(plant)
})
