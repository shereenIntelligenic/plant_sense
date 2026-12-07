import { Leaf } from 'lucide-react'

export function Logo() {
  return <div className="logo"><span><Leaf size={19} /></span><b>verdant</b></div>
}

export function PlantArtwork({ compact = false }: { compact?: boolean }) {
  return <svg className={compact ? 'plant-art compact' : 'plant-art'} viewBox="0 0 300 260" role="img" aria-label="Illustration of a healthy monstera plant">
    <defs><linearGradient id="leafA" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#77a96f"/><stop offset="1" stopColor="#315f43"/></linearGradient><linearGradient id="leafB" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#a2c485"/><stop offset="1" stopColor="#487651"/></linearGradient><filter id="shadow"><feDropShadow dx="0" dy="8" stdDeviation="7" floodOpacity=".15"/></filter></defs>
    <ellipse cx="155" cy="239" rx="74" ry="13" fill="#1e3f2b" opacity=".12"/><path d="M143 215c2-68-16-111-50-148M151 215c5-74 38-117 80-145M149 214c-3-74 8-131 7-173M148 214c-8-58-47-82-92-94M154 215c11-53 47-71 85-86" fill="none" stroke="#426d4b" strokeWidth="5" strokeLinecap="round"/>
    <g filter="url(#shadow)"><path d="M155 43c-25-31-65-14-67 18-2 26 17 43 56 64l11-82Z" fill="url(#leafB)"/><path d="M158 45c24-38 72-29 79 6 6 31-21 53-72 74l-7-80Z" fill="url(#leafA)"/><path d="M93 71c-38-21-69 3-62 36 7 31 38 39 94 36L93 71Z" fill="url(#leafA)"/><path d="M220 76c40-19 72 7 61 39-10 29-43 36-94 29l33-68Z" fill="url(#leafB)"/><path d="M62 121c-34-7-54 19-39 43 14 23 43 23 86 5l-47-48Z" fill="url(#leafB)"/><path d="M237 128c36-4 54 24 36 47-16 21-45 17-86-4l50-43Z" fill="url(#leafA)"/></g>
    <path d="M116 198h78l-8 49h-62l-8-49Z" fill="#d5a77c"/><path d="M111 194h88v13h-88z" rx="5" fill="#edc49c"/><path d="M126 210h58" stroke="#bd845f" strokeWidth="3" opacity=".55"/>
  </svg>
}

export function HealthRing({ value, size = 'large' }: { value: number; size?: 'large' | 'small' }) {
  const dash = Math.round(value * 2.51)
  return <div className={`health-ring ${size}`}><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="40" className="ring-track"/><circle cx="50" cy="50" r="40" className="ring-value" strokeDasharray={`${dash} 251`}/></svg><div><strong>{value}</strong><span>{size === 'large' ? '/ 100' : '%'}</span></div></div>
}
