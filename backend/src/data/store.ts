import { randomUUID } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import type { UserData } from '../types/index.js'

type Database = Record<string, UserData>
const dataFile = resolve(process.env.PLANTSENSE_DATA_FILE ?? '.data/plantsense.json')
let database: Database | undefined
function blankUser(ownerId: string): UserData { const now = new Date().toISOString(); return { plants: [{ id: randomUUID(), ownerId, name: 'Monstera', species: 'Monstera deliciosa', health: 86, tone: 'lime', status: 'Ready to scan', next: 'Check soil in 2 days', location: 'Living room', createdAt: now }], scans: [], careActions: [], reminders: [], feedback: [], readings: [], privacy: { modelImprovementConsent: false, notificationChannels: ['in-app'] } } }
function load(): Database { if (database) return database; if (!existsSync(dataFile)) return (database = {}); try { database = JSON.parse(readFileSync(dataFile, 'utf8')) as Database } catch { database = {} }; return database }
function persist() { mkdirSync(dirname(dataFile), { recursive: true }); writeFileSync(dataFile, JSON.stringify(load(), null, 2)) }
export function getUserData(ownerId: string): UserData { const db = load(); if (!db[ownerId]) { db[ownerId] = blankUser(ownerId); persist() }; return db[ownerId] }
export function updateUserData(ownerId: string, update: (data: UserData) => void): UserData { const data = getUserData(ownerId); update(data); persist(); return data }
export function resetStoreForTests() { database = {} }
