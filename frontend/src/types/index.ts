export type View = 'overview' | 'plants' | 'history' | 'calendar'
export type ScanStep = 'photos' | 'context' | 'analyzing' | 'result'

export interface Plant {
  id: string
  name: string
  species: string
  health: number
  tone: 'lime' | 'coral' | 'blue'
  status: string
  next: string
}

export interface DiagnosisResult {
  id: string
  plantName: string
  species: string
  summary: string
  explanation: string
  confidence: number
  severity: string
  urgency: string
  observations: Array<{ name: string; detail: string; confidence: string }>
  recommendations: Array<{ title: string; reason: string }>
  disclaimer: string
}

export interface ScanContext {
  lastWatered: string
  light: string
  soil: string
  recentChanges: string
}
