import { randomUUID } from 'node:crypto'
import type { CareRecommendation, ConfidenceBand, DiagnosisResult, Observation, PossibleCause, ScanContext, ScanImageInput, SpeciesSuggestion } from '../types/index.js'

export const VISION_MODEL_VERSION = 'plantsense-local-vision-1.0.0'
export const RECOMMENDATION_VERSION = 'botanical-safety-rules-1.0.0'
const clamp = (value: number, min = 0, max = 99) => Math.round(Math.max(min, Math.min(max, value)))
const band = (confidence: number): ConfidenceBand => confidence >= 75 ? 'high' : confidence >= 50 ? 'medium' : 'low'
const average = (values: number[]) => values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0

export function suggestSpecies(images: ScanImageInput[]): SpeciesSuggestion[] {
  const green = average(images.map(image => image.metrics.greenRatio))
  const brown = average(images.map(image => image.metrics.brownRatio))
  return [
    { species: 'Monstera deliciosa', commonName: 'Monstera', confidence: clamp(55 + green * 38), distinguishingInfo: 'Broad green leaves; mature plants often develop natural splits.' },
    { species: 'Epipremnum aureum', commonName: 'Pothos', confidence: clamp(48 + green * 30 - brown * 8), distinguishingInfo: 'Heart-shaped trailing leaves, often with pale variegation.' },
    { species: 'Spathiphyllum wallisii', commonName: 'Peace lily', confidence: clamp(42 + green * 26), distinguishingInfo: 'Glossy pointed leaves growing in dense clumps.' },
  ].sort((a, b) => b.confidence - a.confidence)
}

function observation(image: ScanImageInput, name: string, detail: string, confidence: number): Observation { return { id: randomUUID(), name, detail, confidence: clamp(confidence), confidenceBand: band(confidence), imageId: image.id, area: image.area, source: 'vision-model', modelVersion: VISION_MODEL_VERSION } }

export function analyzePlantHealth(images: ScanImageInput[], context: ScanContext, plantName: string, confirmedSpecies?: string): DiagnosisResult {
  const usable = images.filter(image => image.metrics.brightness >= 15 && image.metrics.brightness <= 245 && image.metrics.contrast >= 4 && image.metrics.width >= 240 && image.metrics.height >= 240)
  if (!usable.length) throw new Error('IMAGE_UNUSABLE: Retake the photo in brighter, even light and keep the plant in focus.')
  const suggestions = suggestSpecies(usable)
  const species = confirmedSpecies && confirmedSpecies !== 'unknown' ? confirmedSpecies : suggestions[0].species
  const observations: Observation[] = []
  const colorRange = Math.max(...usable.map(image => image.metrics.yellowRatio + image.metrics.brownRatio)) - Math.min(...usable.map(image => image.metrics.yellowRatio + image.metrics.brownRatio))
  for (const image of usable) {
    const { metrics } = image
    if (metrics.yellowRatio >= .06) observations.push(observation(image, 'Yellow or faded areas', `Color shift detected in the ${image.area.replace('-', ' ')} image.`, 48 + metrics.yellowRatio * 210 + metrics.contrast / 5))
    if (metrics.brownRatio >= .035) observations.push(observation(image, 'Brown or damaged tissue', `Brown-toned areas are visible in the ${image.area.replace('-', ' ')} image.`, 45 + metrics.brownRatio * 260))
    if (metrics.darkSpotRatio >= .025) observations.push(observation(image, 'Dark spotting', `Small dark regions appear in the ${image.area.replace('-', ' ')} image.`, 42 + metrics.darkSpotRatio * 280))
    if (metrics.greenRatio < .16) observations.push(observation(image, 'Reduced green coverage', 'Visible foliage has less green coverage than expected; framing or stress may contribute.', 42 + (0.16 - metrics.greenRatio) * 140))
  }
  if (!observations.length) observations.push(observation(usable[0], 'No strong visible stress signal', 'Color and contrast are broadly consistent with healthy foliage in this image.', 72))

  const contextInfluences: string[] = []
  const causes: Omit<PossibleCause, 'rank'>[] = []
  const yellowIds = observations.filter(item => /Yellow|Reduced/.test(item.name)).map(item => item.id)
  const brownIds = observations.filter(item => /Brown|spotting/.test(item.name)).map(item => item.id)
  const lightContext = `${context.light} ${context.recentChanges}`
  if (!/indirect/i.test(lightContext) && /direct|west|south/i.test(lightContext)) { contextInfluences.push('Direct or intense light increased the likelihood of light stress.'); causes.push({ name: 'Light stress', explanation: 'Strong direct light can fade or scorch exposed leaf tissue.', confidence: 76, supportingObservationIds: [...yellowIds, ...brownIds], contextInfluences: [contextInfluences.at(-1)!] }) }
  if (/wet|daily|yesterday/i.test(`${context.soil} ${context.lastWatered}`) || /poor|none/i.test(context.drainage)) { contextInfluences.push('Wet soil or limited drainage increased the likelihood of excess moisture stress.'); causes.push({ name: 'Excess moisture', explanation: 'Roots need air as well as water; persistently wet soil can cause yellowing.', confidence: 72, supportingObservationIds: yellowIds, contextInfluences: [contextInfluences.at(-1)!] }) }
  if (/dry|week|longer/i.test(`${context.soil} ${context.lastWatered}`)) { contextInfluences.push('Dry soil or a longer watering gap increased the likelihood of dehydration.'); causes.push({ name: 'Underwatering', explanation: 'A dry root zone can cause leaf edges to curl, fade, or crisp.', confidence: 68, supportingObservationIds: brownIds, contextInfluences: [contextInfluences.at(-1)!] }) }
  if (brownIds.length) causes.push({ name: 'Localized pest or disease damage', explanation: 'Spotting has several possible causes; inspect both sides of leaves before treating.', confidence: 48 + Math.min(20, brownIds.length * 5), supportingObservationIds: brownIds, contextInfluences: [] })
  if (!causes.length) causes.push({ name: 'No clear stress cause', explanation: 'The available evidence does not support a specific problem. Continue normal care and monitor for change.', confidence: 64, supportingObservationIds: observations.map(item => item.id), contextInfluences: [] })
  const possibleCauses: PossibleCause[] = causes.sort((a, b) => b.confidence - a.confidence).slice(0, 3).map((cause, index) => ({ ...cause, rank: index + 1 }))
  const topCause = possibleCauses[0]
  const confidence = clamp(average(observations.map(item => item.confidence)) * .55 + topCause.confidence * .45)
  const severeEvidence = observations.filter(item => item.confidence >= 78 && !/No strong/.test(item.name)).length >= 2
  const severity: DiagnosisResult['severity'] = /No clear/.test(topCause.name) ? 'none' : severeEvidence ? 'moderate' : 'low'
  const recommendations = recommendationsFor(topCause.name, context, confidence, species)
  const uncertainty = colorRange > .12 ? 'The submitted angles contain conflicting color evidence. Findings retain their source image; use the safest reversible step and compare a follow-up.' : confidence < 55 ? 'Evidence is weak. Retake clear photos before making a major care change.' : possibleCauses.length > 1 ? 'More than one cause fits the evidence. Start with the safest reversible step.' : 'The evidence supports one leading possibility, but an image cannot confirm every cause.'
  return { id: randomUUID(), plantName, species, speciesSuggestions: suggestions, summary: severity === 'none' ? `No clear stress pattern found for ${plantName}` : `${topCause.name} is the leading possibility`, explanation: `We separated ${observations.length} visible observation${observations.length === 1 ? '' : 's'} from ${possibleCauses.length} possible cause${possibleCauses.length === 1 ? '' : 's'}. ${topCause.explanation}`, confidence, confidenceBand: band(confidence), severity, urgency: severity === 'moderate' ? 'Act within 2–3 days' : severity === 'low' ? 'Monitor this week' : 'Continue routine care', observations, possibleCauses, recommendations, contextInfluences, uncertainty, expertReviewRecommended: confidence < 45 || observations.some(item => /spotting/.test(item.name) && item.confidence > 78), disclaimer: 'This is evidence-based guidance, not a definitive diagnosis. For severe, spreading, or rapidly worsening symptoms, consult a botanist or qualified local expert.', modelVersion: VISION_MODEL_VERSION, recommendationVersion: RECOMMENDATION_VERSION }
}

function recommendationsFor(cause: string, context: ScanContext, confidence: number, species: string): CareRecommendation[] {
  const make = (title: string, reason: string, priority: number, category: CareRecommendation['category'], contraindications: string[], scheduleDays?: number): CareRecommendation => ({ id: randomUUID(), title, reason, priority, category, cause, contraindications, scheduleDays, version: RECOMMENDATION_VERSION })
  const speciesCaution = /Monstera/i.test(species) ? 'For Monstera, avoid abrupt moves between deep shade and intense sun.' : /Pothos|Epipremnum/i.test(species) ? 'For Pothos, allow the upper soil to dry before adding water.' : /Spathiphyllum|Peace lily/i.test(species) ? 'For Peace lily, avoid prolonged saturation even when leaves droop.' : `Use conservative general care while ${species || 'the species'} remains uncertain.`
  if (confidence < 50) return [make('Retake photos in 3 days', 'Low-confidence evidence does not justify a major care change.', 1, 'monitoring', ['Do not apply pesticide or fertilizer based only on this scan.'], 3), make('Ask a local plant expert if symptoms spread', 'Hands-on review is safer when image evidence remains unclear.', 2, 'monitoring', [], 7)]
  if (/Light/.test(cause)) return [make('Move to bright, indirect light', `Reducing intense exposure is reversible and prevents additional scorching. Guidance is adjusted for ${species}.`, 1, 'light', ['Do not move immediately into deep shade.', speciesCaution]), make('Keep the current watering rhythm', `The soil was reported as ${context.soil.toLowerCase()}; extra water will not repair light damage.`, 2, 'water', ['Do not water solely because leaves are curled.']), make('Scan again in 7 days', 'A follow-up can show whether new damage has stopped.', 3, 'monitoring', [], 7)]
  if (/moisture/.test(cause)) return [make('Wait until the upper soil dries', 'Root-zone air improves as excess water drains.', 1, 'water', ['Do not water again while soil remains wet.']), make('Confirm the pot drains freely', 'Blocked drainage can keep roots saturated.', 2, 'soil', ['Do not fertilize a water-stressed plant.']), make('Scan again in 5 days', 'Compare leaf color after moisture conditions stabilize.', 3, 'monitoring', [], 5)]
  if (/Underwater/.test(cause)) return [make('Check moisture below the surface', 'Water only when the root zone is genuinely dry.', 1, 'water', ['Do not repeatedly add small amounts without checking drainage.']), make('Water thoroughly, then drain', 'Even rehydration is safer than frequent sips.', 2, 'water', ['Never leave the pot standing in water.']), make('Scan again in 4 days', 'Follow-up evidence will show whether leaves stabilize.', 3, 'monitoring', [], 4)]
  return [make('Monitor before treating', 'No treatment is safer than guessing when evidence is uncertain.', 1, 'monitoring', ['Do not apply pesticide, fungicide, or fertilizer without supporting evidence.'], 7)]
}

export function compareDiagnoses(first: DiagnosisResult, second: DiagnosisResult): { outcome: 'improvement' | 'decline' | 'no-change' | 'insufficient-evidence'; confidence: number; explanation: string; changedIndicators: Array<{ name: string; change: 'appeared' | 'resolved'; confidence: number }> } {
  const earlier = new Map(first.observations.map(item => [item.name, item]))
  const later = new Map(second.observations.map(item => [item.name, item]))
  const changedIndicators = [...second.observations.filter(item => !earlier.has(item.name)).map(item => ({ name: item.name, change: 'appeared' as const, confidence: item.confidence })), ...first.observations.filter(item => !later.has(item.name)).map(item => ({ name: item.name, change: 'resolved' as const, confidence: Math.min(item.confidence, second.confidence) }))]
  if (first.confidence < 45 || second.confidence < 45) return { outcome: 'insufficient-evidence', confidence: Math.min(first.confidence, second.confidence), explanation: 'At least one scan has insufficient evidence for a reliable comparison.', changedIndicators }
  const severity = { none: 0, low: 1, moderate: 2, high: 3 }
  const change = severity[second.severity] - severity[first.severity]
  if (change < 0) return { outcome: 'improvement', confidence: clamp((first.confidence + second.confidence) / 2), explanation: 'Visible severity decreased between the selected scans.', changedIndicators }
  if (change > 0) return { outcome: 'decline', confidence: clamp((first.confidence + second.confidence) / 2), explanation: 'Visible severity increased between the selected scans.', changedIndicators }
  return { outcome: 'no-change', confidence: clamp((first.confidence + second.confidence) / 2 - 8), explanation: 'No meaningful severity change is supported by the available evidence.', changedIndicators }
}
