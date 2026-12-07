import { configureStore } from '@reduxjs/toolkit'
import plantsReducer from '../features/plants/plantsSlice'
import scanReducer from '../features/scan/scanSlice'
import uiReducer from '../features/ui/uiSlice'

export const store = configureStore({
  reducer: { plants: plantsReducer, scan: scanReducer, ui: uiReducer },
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
