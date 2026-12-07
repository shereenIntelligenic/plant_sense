import { Bell, CalendarDays, CircleHelp, History, Home, Menu, MoreHorizontal, ScanLine, Search, Settings, Sprout, X } from 'lucide-react'
import { useAppDispatch, useAppSelector } from '../../app/hooks'
import { openScan } from '../../features/scan/scanSlice'
import { setMobileMenu, setView, showToast } from '../../features/ui/uiSlice'
import type { View } from '../../types'
import { Logo } from '../common/Brand'

const navItems: { id: View; label: string; icon: typeof Home }[] = [
  { id: 'overview', label: 'Overview', icon: Home },
  { id: 'plants', label: 'My plants', icon: Sprout },
  { id: 'history', label: 'Scan history', icon: History },
  { id: 'calendar', label: 'Care calendar', icon: CalendarDays },
]

export function Sidebar() {
  const dispatch = useAppDispatch()
  const { view, mobileMenu, reminders } = useAppSelector(state => state.ui)
  return <><aside className={`sidebar ${mobileMenu ? 'show' : ''}`}><div className="sidebar-top"><Logo/><button className="close-menu icon-btn" onClick={() => dispatch(setMobileMenu(false))} aria-label="Close menu"><X size={20}/></button></div><nav><p className="nav-label">Workspace</p>{navItems.map(item => <button key={item.id} className={view === item.id ? 'active' : ''} onClick={() => dispatch(setView(item.id))}><item.icon size={19}/><span>{item.label}</span>{item.id === 'calendar' && <em>{reminders}</em>}</button>)}</nav><button className="new-scan-side" onClick={() => dispatch(openScan())}><ScanLine size={18}/> New plant scan</button><div className="sidebar-bottom"><button onClick={() => dispatch(showToast('Help center opened'))}><CircleHelp size={18}/> Help & guides</button><button onClick={() => dispatch(showToast('Settings are ready'))}><Settings size={18}/> Settings</button><div className="profile-card"><div className="avatar">SR</div><div><strong>Shereen R.</strong><span>Plant parent</span></div><MoreHorizontal size={18}/></div></div></aside>{mobileMenu && <button className="menu-scrim" onClick={() => dispatch(setMobileMenu(false))} aria-label="Close menu"/>}</>
}

export function Topbar() {
  const dispatch = useAppDispatch()
  const connected = useAppSelector(state => state.plants.connected)
  return <header className="topbar"><button className="mobile-menu-btn icon-btn" onClick={() => dispatch(setMobileMenu(true))} aria-label="Open menu"><Menu size={22}/></button><div className="mobile-logo"><Logo/></div><label className="search-box"><Search size={18}/><input placeholder="Search plants, scans, care..."/><kbd>⌘ K</kbd></label><div className="top-actions"><span className={`api-status ${connected ? 'connected' : ''}`} title={connected ? 'Backend connected' : 'Using cached data'}>{connected ? 'API live' : 'Offline'}</span><button className="icon-btn has-dot" onClick={() => dispatch(showToast('You’re all caught up'))} aria-label="Notifications"><Bell size={20}/><i/></button><button className="top-avatar">SR</button></div></header>
}

export function BottomNav() {
  const dispatch = useAppDispatch()
  const view = useAppSelector(state => state.ui.view)
  return <nav className="bottom-nav">{navItems.slice(0, 3).map(item => <button key={item.id} className={view === item.id ? 'active' : ''} onClick={() => dispatch(setView(item.id))}><item.icon size={20}/><span>{item.label.replace('Scan ', '')}</span></button>)}<button className="scan-fab" onClick={() => dispatch(openScan())}><ScanLine size={23}/></button><button className={view === 'calendar' ? 'active' : ''} onClick={() => dispatch(setView('calendar'))}><CalendarDays size={20}/><span>Care</span></button></nav>
}
