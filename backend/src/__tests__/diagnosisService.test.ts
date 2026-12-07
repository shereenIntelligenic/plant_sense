import assert from 'node:assert/strict'
import { test } from 'node:test'
import { analyzePlantHealth } from '../services/diagnosisService.js'

test('analysis confidence increases with useful photo evidence', () => {
  const context = { lastWatered: '2–4 days ago', light: 'Bright, indirect', soil: 'Slightly damp', recentChanges: 'Moved near west window' }
  assert.ok(analyzePlantHealth(3, context).confidence > analyzePlantHealth(1, context).confidence)
})
