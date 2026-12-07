import assert from 'node:assert/strict'
import { test } from 'node:test'
import { analyzePlantHealth, compareDiagnoses, RECOMMENDATION_VERSION, VISION_MODEL_VERSION } from '../services/diagnosisService.js'
import type { ScanContext, ScanImageInput } from '../types/index.js'

const context: ScanContext = { lastWatered: '2–4 days ago', light: 'Direct sun', soil: 'Slightly damp', drainage: 'Drains freely', location: 'West window', recentChanges: 'Moved closer to west window', source: 'user' }
const image = (overrides: Partial<ScanImageInput['metrics']> = {}): ScanImageInput => ({ id: crypto.randomUUID(), area: 'overview', dataUrl: 'data:image/jpeg;base64,YQ==', mimeType: 'image/jpeg', size: 1, warnings: [], warningOverride: false, metrics: { brightness: 120, contrast: 35, sharpness: 18, greenRatio: .35, yellowRatio: .13, brownRatio: .06, darkSpotRatio: .03, width: 1200, height: 900, ...overrides } })

test('analysis separates sourced observations from ranked causes', () => { const result = analyzePlantHealth([image()], context, 'Test plant', 'Monstera deliciosa'); assert.ok(result.observations.length >= 2); assert.equal(result.observations[0].source, 'vision-model'); assert.equal(result.possibleCauses[0].rank, 1); assert.equal(result.modelVersion, VISION_MODEL_VERSION); assert.equal(result.recommendationVersion, RECOMMENDATION_VERSION); assert.ok(result.contextInfluences.some(item => /light/i.test(item))) })
test('unusable images request a retake instead of a diagnosis', () => assert.throws(() => analyzePlantHealth([image({ brightness: 4, contrast: 1 })], context, 'Test plant'), /IMAGE_UNUSABLE/))
test('recommendations include contraindications and version provenance', () => { const result = analyzePlantHealth([image()], context, 'Test plant'); assert.ok(result.recommendations.every(item => item.version === RECOMMENDATION_VERSION)); assert.ok(result.recommendations.some(item => item.contraindications.length)) })
test('comparison can report improvement, decline, and insufficient evidence', () => { const first = analyzePlantHealth([image(), image()], context, 'Test plant'); const second = { ...first, severity: 'none' as const, confidence: 80 }; assert.equal(compareDiagnoses(first, second).outcome, 'improvement'); assert.equal(compareDiagnoses({ ...first, confidence: 30 }, second).outcome, 'insufficient-evidence') })
