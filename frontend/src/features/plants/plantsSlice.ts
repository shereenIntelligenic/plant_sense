import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { api } from '../../services/api'
import type { Plant } from '../../types'

const seedPlants: Plant[] = [
  { id: 'monstera-1', name: 'Monstera', species: 'Monstera deliciosa', health: 86, tone: 'lime', status: 'Recovering', next: 'Water in 2 days' },
  { id: 'birdie-1', name: 'Birdie', species: 'Bird of paradise', health: 94, tone: 'coral', status: 'Thriving', next: 'Rotate tomorrow' },
  { id: 'pepper-1', name: 'Pepper', species: 'Peperomia obtusifolia', health: 91, tone: 'blue', status: 'Stable', next: 'Mist on Friday' },
]

export const fetchPlants = createAsyncThunk('plants/fetchPlants', api.getPlants)

const plantsSlice = createSlice({
  name: 'plants',
  initialState: { items: seedPlants, loading: false, connected: false },
  reducers: {},
  extraReducers: builder => builder
    .addCase(fetchPlants.pending, state => { state.loading = true })
    .addCase(fetchPlants.fulfilled, (state, action) => { state.items = action.payload; state.loading = false; state.connected = true })
    .addCase(fetchPlants.rejected, state => { state.loading = false; state.connected = false }),
})

export default plantsSlice.reducer
