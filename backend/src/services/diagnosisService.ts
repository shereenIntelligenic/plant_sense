import { randomUUID } from 'node:crypto'
import type { DiagnosisResult, ScanContext } from '../types/index.js'

/**
 * Stable analysis boundary. Replace this rule-based implementation with the
 * production CV/ML inference client without changing the HTTP or Redux contract.
 */
export function analyzePlantHealth(photoCount: number, context: ScanContext): DiagnosisResult {
  const directLightEvidence = /window|direct|west/i.test(`${context.light} ${context.recentChanges}`)
  const confidence = Math.min(94, 74 + photoCount * 2 + (directLightEvidence ? 2 : 0))

  return {
    id: randomUUID(),
    plantName: 'Monstera',
    species: 'Monstera deliciosa',
    summary: 'Your Monstera is likely getting too much direct light',
    explanation: 'We found early leaf curl and faint edge fading. The recent move toward a west-facing window makes light stress the most likely cause.',
    confidence,
    severity: 'Low–moderate',
    urgency: 'Act this week',
    observations: [
      { name: 'Leaf edge curl', detail: `Seen across ${Math.max(1, photoCount)} submitted photo${photoCount === 1 ? '' : 's'}`, confidence: 'High confidence' },
      { name: 'Faint edge fading', detail: 'Mostly on upper leaves', confidence: 'Medium confidence' },
    ],
    recommendations: [
      { title: 'Move it 3–5 feet from the window', reason: 'Bright indirect light can support recovery without more scorching.' },
      { title: 'Keep your usual watering rhythm', reason: `The soil is ${context.soil.toLowerCase()}. Do not add extra water for leaf curl.` },
      { title: 'Scan again in 7 days', reason: 'A follow-up will show whether the curl is easing.' },
    ],
    disclaimer: 'This is guidance, not a definitive diagnosis. For severe or rapidly worsening symptoms, consult a local plant expert.',
  }
}
