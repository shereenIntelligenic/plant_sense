import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit'
import { api } from '../../services/api'
import type { DiagnosisResult, ScanContext, ScanStep } from '../../types'

interface ScanState {
  open: boolean
  step: ScanStep
  photos: string[]
  context: ScanContext
  result: DiagnosisResult | null
  error: string | null
}

const initialState: ScanState = {
  open: false,
  step: 'photos',
  photos: [],
  context: { lastWatered: '2–4 days ago', light: 'Bright, indirect', soil: 'Slightly damp', recentChanges: 'Moved closer to the west window two weeks ago.' },
  result: null,
  error: null,
}

export const analyzePlant = createAsyncThunk('scan/analyze', async (_, { getState }) => {
  const state = getState() as { scan: ScanState }
  return api.analyzeScan(state.scan.photos.length, state.scan.context)
})

const scanSlice = createSlice({
  name: 'scan',
  initialState,
  reducers: {
    openScan: state => { state.open = true; state.step = 'photos'; state.result = null; state.error = null },
    closeScan: state => { state.open = false; state.photos = []; state.step = 'photos' },
    setStep: (state, action: PayloadAction<ScanStep>) => { state.step = action.payload },
    addPhoto: (state, action: PayloadAction<string>) => { if (state.photos.length < 3) state.photos.push(action.payload) },
    removePhoto: (state, action: PayloadAction<number>) => { state.photos.splice(action.payload, 1) },
    updateContext: (state, action: PayloadAction<Partial<ScanContext>>) => { state.context = { ...state.context, ...action.payload } },
  },
  extraReducers: builder => builder
    .addCase(analyzePlant.pending, state => { state.step = 'analyzing'; state.error = null })
    .addCase(analyzePlant.fulfilled, (state, action) => { state.result = action.payload; state.step = 'result' })
    .addCase(analyzePlant.rejected, state => { state.error = 'The analysis service is unavailable. Please try again.'; state.step = 'context' }),
})

export const { openScan, closeScan, setStep, addPhoto, removePhoto, updateContext } = scanSlice.actions
export default scanSlice.reducer
