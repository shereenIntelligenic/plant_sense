import type { Plant } from '../types/index.js'

export const plants: Plant[] = [
  { id: 'monstera-1', name: 'Monstera', species: 'Monstera deliciosa', health: 86, tone: 'lime', status: 'Recovering', next: 'Water in 2 days' },
  { id: 'birdie-1', name: 'Birdie', species: 'Bird of paradise', health: 94, tone: 'coral', status: 'Thriving', next: 'Rotate tomorrow' },
  { id: 'pepper-1', name: 'Pepper', species: 'Peperomia obtusifolia', health: 91, tone: 'blue', status: 'Stable', next: 'Mist on Friday' },
]

export const reminders: Array<{ id: string; plantId: string; title: string; scheduledFor: string }> = [
  { id: 'reminder-1', plantId: 'birdie-1', title: 'Rotate Birdie', scheduledFor: '2026-12-08T12:00:00.000Z' },
  { id: 'reminder-2', plantId: 'monstera-1', title: 'Check Monstera soil', scheduledFor: '2026-12-09T09:00:00.000Z' },
]
