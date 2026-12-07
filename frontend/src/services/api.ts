import type { CareAction, Plant, Reading, Reminder, Scan, ScanContext, ScanImage } from '../types'

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:4000/api'
const tokenKey = 'plantsense-private-token'
function privateToken() { let token = localStorage.getItem(tokenKey); if (!token) { token = crypto.randomUUID() + crypto.randomUUID(); localStorage.setItem(tokenKey, token) }; return token }
async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, { headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${privateToken()}`, ...options?.headers }, ...options })
  if (!response.ok) { const detail = await response.json().catch(() => ({})) as { message?: string }; throw new Error(detail.message ?? `API request failed (${response.status})`) }
  if (response.status === 204) return undefined as T
  return response.json() as Promise<T>
}
export const api = {
  getPlants: () => request<Plant[]>('/plants'),
  createPlant: (name: string, species = 'Unknown', location = '') => request<Plant>('/plants', { method: 'POST', body: JSON.stringify({ name, species, location }) }),
  deletePlant: (id: string) => request<void>(`/plants/${id}`, { method: 'DELETE' }),
  setBaseline: (plantId: string, scanId: string | null) => request<Plant>(`/plants/${plantId}/baseline`, { method: 'PATCH', body: JSON.stringify({ scanId }) }),
  analyzeScan: (plantId: string, images: ScanImage[], context: ScanContext, confirmedSpecies: string) => request<Scan>('/scans/analyze', { method: 'POST', body: JSON.stringify({ plantId, images, context, confirmedSpecies }) }),
  getScans: (plantId?: string) => request<Scan[]>(`/scans${plantId ? `?plantId=${encodeURIComponent(plantId)}` : ''}`),
  deleteScan: (id: string) => request<void>(`/scans/${id}`, { method: 'DELETE' }),
  deleteImage: (scanId: string, imageId: string) => request<void>(`/scans/${scanId}/images/${imageId}`, { method: 'DELETE' }),
  setOutcome: (scanId: string, outcome: string, note?: string) => request<Scan>(`/scans/${scanId}/outcome`, { method: 'PATCH', body: JSON.stringify({ outcome, note }) }),
  compareScans: (firstScanId: string, secondScanId: string) => request<{ outcome: string; confidence: number; explanation: string; images: ScanImage[]; careActions: CareAction[]; changedIndicators: Array<{name:string;change:string;confidence:number}> }>('/scans/compare', { method: 'POST', body: JSON.stringify({ firstScanId, secondScanId }) }),
  getCareActions: () => request<CareAction[]>('/care-actions'),
  createCareAction: (body: { plantId: string; scanId: string; recommendationId?: string; title: string; note?: string }) => request<CareAction>('/care-actions', { method: 'POST', body: JSON.stringify(body) }),
  updateCareAction: (id: string, body: { completed?: boolean; outcome?: string; note?: string }) => request<CareAction>(`/care-actions/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  getReminders: () => request<Reminder[]>('/reminders'),
  createReminder: (body: { plantId: string; scanId?: string; recommendationId?: string; title: string; daysFromNow: number; channel?: string }) => request<Reminder>('/reminders', { method: 'POST', body: JSON.stringify(body) }),
  updateReminder: (id: string, body: { status?: string; scheduledFor?: string; channel?: string }) => request<Reminder>(`/reminders/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  deleteReminder: (id: string) => request<void>(`/reminders/${id}`, { method: 'DELETE' }),
  submitFeedback: (body: { plantId: string; scanId: string; helpful: boolean; type: string; note?: string; followUpImage?: ScanImage }) => request<{ message: string }>('/feedback', { method: 'POST', body: JSON.stringify(body) }),
  getReadings: (plantId?: string) => request<Reading[]>(`/readings${plantId ? `?plantId=${encodeURIComponent(plantId)}` : ''}`),
  getPrivacy: () => request<{ modelImprovementConsent: boolean; notificationChannels: string[]; processing: string; retention: string; ownership: string }>('/privacy'),
  updatePrivacy: (body: { modelImprovementConsent?: boolean; notificationChannels?: string[] }) => request('/privacy', { method: 'PATCH', body: JSON.stringify(body) }),
}
