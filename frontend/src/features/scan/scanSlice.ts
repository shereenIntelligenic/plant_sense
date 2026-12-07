import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit'
import { api } from '../../services/api'
import type { Scan, ScanContext, ScanImage, ScanStep } from '../../types'

interface ScanState { open: boolean; step: ScanStep; plantId: string; images: ScanImage[]; context: ScanContext; confirmedSpecies: string; scan: Scan | null; error: string | null }
const initialState: ScanState = { open: false, step: 'photos', plantId: '', images: [], context: { lastWatered: 'I don’t know', light: 'I don’t know', soil: 'I don’t know', drainage: 'I don’t know', location: '', recentChanges: '', humidity: null, temperature: null, source: 'user' }, confirmedSpecies: 'unknown', scan: null, error: null }
export const analyzePlant = createAsyncThunk('scan/analyze', async (_, { getState }) => { const state = getState() as { scan: ScanState; plants: { items: Array<{ id: string }> } }; const plantId = state.scan.plantId || state.plants.items[0]?.id; if (!plantId) throw new Error('Add a plant before scanning.'); return api.analyzeScan(plantId, state.scan.images, state.scan.context, state.scan.confirmedSpecies) })
const scanSlice = createSlice({ name: 'scan', initialState, reducers: {
  openScan: (state, action: PayloadAction<string | undefined>) => { state.open = true; state.step = 'photos'; state.scan = null; state.error = null; state.plantId = action.payload ?? state.plantId },
  closeScan: state => { state.open = false; state.images = []; state.step = 'photos'; state.error = null },
  setStep: (state, action: PayloadAction<ScanStep>) => { state.step = action.payload },
  setPlantId: (state, action: PayloadAction<string>) => { state.plantId = action.payload },
  addImage: (state, action: PayloadAction<ScanImage>) => { if (state.images.length < 5) state.images.push(action.payload) },
  removeImage: (state, action: PayloadAction<number>) => { state.images.splice(action.payload, 1) },
  overrideImageWarning: (state, action: PayloadAction<number>) => { const image = state.images[action.payload]; if (image) image.warningOverride = !image.warningOverride },
  updateContext: (state, action: PayloadAction<Partial<ScanContext>>) => { state.context = { ...state.context, ...action.payload } },
  setConfirmedSpecies: (state, action: PayloadAction<string>) => { state.confirmedSpecies = action.payload },
}, extraReducers: builder => builder.addCase(analyzePlant.pending, state => { state.step = 'analyzing'; state.error = null }).addCase(analyzePlant.fulfilled, (state, action) => { state.scan = action.payload; state.step = 'result' }).addCase(analyzePlant.rejected, (state, action) => { state.error = action.error.message ?? 'The analysis service is unavailable. Please try again.'; state.step = 'context' }) })
export const { openScan, closeScan, setStep, setPlantId, addImage, removeImage, overrideImageWarning, updateContext, setConfirmedSpecies } = scanSlice.actions
export default scanSlice.reducer
