import { useEffect } from 'react'
import { Check } from 'lucide-react'
import { useAppDispatch, useAppSelector } from './app/hooks'
import { CalendarView } from './components/calendar/CalendarView'
import { Overview } from './components/dashboard/Overview'
import { HistoryView } from './components/history/HistoryView'
import { BottomNav, Sidebar, Topbar } from './components/layout/AppNavigation'
import { PlantsView } from './components/plants/PlantsView'
import { ScanModal } from './components/scan/ScanModal'
import { fetchPlants } from './features/plants/plantsSlice'
import { clearToast } from './features/ui/uiSlice'

export default function App() {
  const dispatch = useAppDispatch()
  const { view, toast } = useAppSelector(state => state.ui)

  useEffect(() => { dispatch(fetchPlants()) }, [dispatch])
  useEffect(() => {
    if (!toast) return
    const timeout = window.setTimeout(() => dispatch(clearToast()), 2800)
    return () => window.clearTimeout(timeout)
  }, [dispatch, toast])

  return <div className="app-shell"><Sidebar/><main><Topbar/><section className="content">{view === 'overview' && <Overview/>}{view === 'plants' && <PlantsView/>}{view === 'history' && <HistoryView/>}{view === 'calendar' && <CalendarView/>}</section></main><BottomNav/><ScanModal/>{toast && <div className="toast"><Check size={17}/>{toast}</div>}</div>
}
