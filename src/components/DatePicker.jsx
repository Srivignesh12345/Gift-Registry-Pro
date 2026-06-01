import { useState, useRef, useEffect } from 'react'

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December']
const DAYS = ['Su','Mo','Tu','We','Th','Fr','Sa']

// value: 'YYYY-MM-DD' string, onChange: (val) => void
export default function DatePicker({ value, onChange, placeholder = 'DD / MM / YYYY' }) {
  const [open, setOpen] = useState(false)
  const [view, setView] = useState(() => {
    const d = value ? new Date(value) : new Date()
    return { month: d.getMonth(), year: d.getFullYear() }
  })
  const ref = useRef()

  // Close on outside click
  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  // Sync view when value changes externally
  useEffect(() => {
    if (value) {
      const d = new Date(value)
      setView({ month: d.getMonth(), year: d.getFullYear() })
    }
  }, [value])

  const display = value
    ? (() => { const [y,m,d] = value.split('-'); return `${d} / ${m} / ${y}` })()
    : ''

  const daysInMonth = new Date(view.year, view.month + 1, 0).getDate()
  const firstDay = new Date(view.year, view.month, 1).getDay()

  const prevMonth = () => setView(v => {
    const m = v.month === 0 ? 11 : v.month - 1
    const y = v.month === 0 ? v.year - 1 : v.year
    return { month: m, year: y }
  })
  const nextMonth = () => setView(v => {
    const m = v.month === 11 ? 0 : v.month + 1
    const y = v.month === 11 ? v.year + 1 : v.year
    return { month: m, year: y }
  })

  const selectDay = (day) => {
    const mm = String(view.month + 1).padStart(2, '0')
    const dd = String(day).padStart(2, '0')
    onChange(`${view.year}-${mm}-${dd}`)
    setOpen(false)
  }

  const today = new Date()
  const todayStr = `${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,'0')}-${String(today.getDate()).padStart(2,'0')}`

  const cells = []
  for (let i = 0; i < firstDay; i++) cells.push(null)
  for (let d = 1; d <= daysInMonth; d++) cells.push(d)

  const selectedDay = value ? parseInt(value.split('-')[2]) : null
  const isSelectedMonth = value && parseInt(value.split('-')[1]) - 1 === view.month && parseInt(value.split('-')[0]) === view.year

  return (
    <div className="relative" ref={ref}>
      {/* Input trigger */}
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className="input flex items-center justify-between gap-2 text-left"
        style={{ color: display ? 'var(--text)' : 'var(--text3)' }}
      >
        <span className="flex items-center gap-2">
          <span className="text-base">📅</span>
          <span className="text-sm font-medium">{display || placeholder}</span>
        </span>
        <svg className="w-4 h-4 shrink-0" style={{ color: 'var(--text3)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* Calendar popup */}
      {open && (
        <div className="dp-popup absolute z-50 top-full mt-2 left-0 w-72 rounded-2xl shadow-2xl overflow-hidden"
          style={{ backgroundColor: 'var(--bg2)', border: '1px solid var(--border)' }}>

          {/* Header */}
          <div className="dp-header flex items-center justify-between px-4 py-3">
            <button type="button" onClick={prevMonth} className="dp-nav-btn">‹</button>
            <span className="text-sm font-bold" style={{ color: '#fff' }}>
              {MONTHS[view.month]} {view.year}
            </span>
            <button type="button" onClick={nextMonth} className="dp-nav-btn">›</button>
          </div>

          {/* Day labels */}
          <div className="grid grid-cols-7 px-3 pt-2 pb-1">
            {DAYS.map(d => (
              <div key={d} className="text-center text-xs font-semibold py-1" style={{ color: 'var(--text3)' }}>{d}</div>
            ))}
          </div>

          {/* Cells */}
          <div className="grid grid-cols-7 px-3 pb-3 gap-y-1">
            {cells.map((day, i) => {
              if (!day) return <div key={`e-${i}`} />
              const isToday = todayStr === `${view.year}-${String(view.month+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`
              const isSelected = isSelectedMonth && selectedDay === day
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => selectDay(day)}
                  className="dp-day"
                  style={{
                    backgroundColor: isSelected ? 'var(--primary)' : isToday ? 'rgba(124,58,237,0.12)' : 'transparent',
                    color: isSelected ? '#fff' : isToday ? 'var(--primary)' : 'var(--text)',
                    fontWeight: isSelected || isToday ? '700' : '400',
                  }}
                >
                  {day}
                </button>
              )
            })}
          </div>

          {/* Today shortcut */}
          <div className="px-3 pb-3">
            <button
              type="button"
              onClick={() => { onChange(todayStr); setOpen(false) }}
              className="w-full text-xs font-semibold py-2 rounded-xl transition-all"
              style={{ backgroundColor: 'rgba(124,58,237,0.1)', color: 'var(--primary)' }}
            >
              Today
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
