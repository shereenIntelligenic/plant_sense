import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { View } from '../../types'

interface UiState {
  view: View
  mobileMenu: boolean
  toast: string
  reminders: number
  careDone: boolean[]
}

const initialState: UiState = { view: 'overview', mobileMenu: false, toast: '', reminders: 2, careDone: [false, false, false] }

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setView: (state, action: PayloadAction<View>) => { state.view = action.payload; state.mobileMenu = false },
    setMobileMenu: (state, action: PayloadAction<boolean>) => { state.mobileMenu = action.payload },
    showToast: (state, action: PayloadAction<string>) => { state.toast = action.payload },
    clearToast: state => { state.toast = '' },
    addReminder: state => { state.reminders += 1; state.toast = 'Reminder added for Thursday at 9:00 AM' },
    toggleCare: (state, action: PayloadAction<number>) => { state.careDone[action.payload] = !state.careDone[action.payload] },
  },
})

export const { setView, setMobileMenu, showToast, clearToast, addReminder, toggleCare } = uiSlice.actions
export default uiSlice.reducer
