import { useState, useRef, useEffect } from 'react'

// value: 'HH:MM' (24h), onChange: (val) => void
export default function TimePicker({ value, onChange, placeholder = 'HH : MM' }) {
  const [open, setOpen] = useState(false)
  const ref = useRef()

  const hours   = Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0'))
  const minutes = ['00','05','10','15','20','25','30','35','40','45','50','55']

  // Parse value (24h) → display (12h)
  const parse = (v) => {
    if (!v) return { h: '', m: '', period: 'AM' }
    const [hh, mm] = v.split(':')
    const h24 = parseInt(hh)
    const period = h24 >= 12 ? 'PM' : 'AM'
    const h12 = h24 === 0 ? 12 : h24 > 12 ? h24 - 12 : h24
    return { h: String(h12).padStart(2, '0'), m: mm || '00', period }
  }

  const { h, m, period } = parse(value)

  const emit = (newH, newM, newPeriod) => {
    let h24 = parseInt(newH)
    if (newPeriod === 'AM' && h24 === 12) h24 = 0
    if (newPeriod === 'PM' && h24 !== 12) h24 += 12
    onChange(`${String(h24).padStart(2, '0')}:${newM}`)
  }

  const display = value ? `${h} : ${m} ${period}` : ''

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className="input flex items-center justify-between gap-2 text-left"
        style={{ color: display ? 'var(--text)' : 'var(--text3)' }}
      >
        <span className="flex items-center gap-2">
          <span className="text-base">🕐</span>
          <span className="text-sm font-medium">{display || placeholder}</span>
        </span>
        <svg className="w-4 h-4 shrink-0" style={{ color: 'var(--text3)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open && (
        <div className="absolute z-50 top-full mt-2 left-0 rounded-2xl shadow-2xl overflow-hidden w-64"
          style={{ backgroundColor: 'var(--bg2)', border: '1px solid var(--border)' }}>

          {/* Header */}
          <div className="dp-header px-4 py-3 text-center">
            <span className="text-sm font-bold text-white">Select Time</span>
          </div>

          <div className="p-4 space-y-4">
            {/* Hour */}
            <div>
              <p className="text-xs font-semibold mb-2" style={{ color: 'var(--text2)' }}>Hour</p>
              <div className="grid grid-cols-6 gap-1">
                {hours.map(hv => (
                  <button
                    key={hv}
                    type="button"
                    onClick={() => emit(hv, m || '00', period)}
                    className="tp-cell"
                    style={{
                      backgroundColor: h === hv ? 'var(--primary)' : 'var(--bg)',
                      color: h === hv ? '#fff' : 'var(--text)',
                      border: `1px solid ${h === hv ? 'var(--primary)' : 'var(--border)'}`,
                    }}
                  >
                    {hv}
                  </button>
                ))}
              </div>
            </div>

            {/* Minute */}
            <div>
              <p className="text-xs font-semibold mb-2" style={{ color: 'var(--text2)' }}>Minute</p>
              <div className="grid grid-cols-6 gap-1">
                {minutes.map(mv => (
                  <button
                    key={mv}
                    type="button"
                    onClick={() => emit(h || '12', mv, period)}
                    className="tp-cell"
                    style={{
                      backgroundColor: m === mv ? 'var(--primary)' : 'var(--bg)',
                      color: m === mv ? '#fff' : 'var(--text)',
                      border: `1px solid ${m === mv ? 'var(--primary)' : 'var(--border)'}`,
                    }}
                  >
                    {mv}
                  </button>
                ))}
              </div>
            </div>

            {/* AM / PM */}
            <div className="flex gap-2">
              {['AM','PM'].map(p => (
                <button
                  key={p}
                  type="button"
                  onClick={() => emit(h || '12', m || '00', p)}
                  className="flex-1 py-2 rounded-xl text-sm font-bold transition-all"
                  style={{
                    backgroundColor: period === p ? 'var(--primary)' : 'var(--bg)',
                    color: period === p ? '#fff' : 'var(--text2)',
                    border: `1.5px solid ${period === p ? 'var(--primary)' : 'var(--border)'}`,
                  }}
                >
                  {p}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setOpen(false)}
              className="w-full py-2 rounded-xl text-sm font-semibold text-white transition-all"
              style={{ backgroundColor: 'var(--primary)' }}
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
