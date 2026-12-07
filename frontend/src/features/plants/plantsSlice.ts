import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { api } from '../../services/api'
import type { Plant } from '../../types'

const seedPlants: Plant[] = []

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
