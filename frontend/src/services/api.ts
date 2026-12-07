import type { DiagnosisResult, Plant, ScanContext } from '../types'

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:4000/api'

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options?.headers },
    ...options,
  })
  if (!response.ok) throw new Error(`API request failed (${response.status})`)
  return response.json() as Promise<T>
}

export const api = {
  getPlants: () => request<Plant[]>('/plants'),
  analyzeScan: (photoCount: number, context: ScanContext) => request<DiagnosisResult>('/scans/analyze', {
    method: 'POST',
    body: JSON.stringify({ plantId: 'monstera-1', photoCount, context }),
  }),
  createReminder: () => request<{ id: string; scheduledFor: string }>('/reminders', {
    method: 'POST',
    body: JSON.stringify({ plantId: 'monstera-1', title: 'Follow-up scan', daysFromNow: 7 }),
  }),
}
