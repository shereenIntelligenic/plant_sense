import assert from 'node:assert/strict'
import { test } from 'node:test'
import { analyzePlantHealth } from '../services/diagnosisService.js'
import type { ScanImageInput } from '../types/index.js'

const healthy: ScanImageInput = { id: 'healthy', area: 'overview', dataUrl: 'data:image/jpeg;base64,YQ==', mimeType: 'image/jpeg', size: 1, warnings: [], warningOverride: false, metrics: { brightness: 120, contrast: 35, sharpness: 18, greenRatio: .45, yellowRatio: 0, brownRatio: 0, darkSpotRatio: 0, width: 1200, height: 900 } }
test('bright indirect light is not mistaken for direct-light stress', () => { const result = analyzePlantHealth([healthy], { lastWatered: 'I don’t know', light: 'Bright, indirect', soil: 'I don’t know', drainage: 'Drains freely', location: '', recentChanges: '', source: 'user' }, 'Healthy plant'); assert.equal(result.severity, 'none'); assert.ok(result.confidence >= 55) })
