import { useState, useEffect, useCallback } from 'react'
import { useApp } from '../context/AppContext'

// mode: 'unlock' | 'setup'
export default function PinLock({ mode = 'unlock', onDone }) {
  const { pin, savePin, setUnlocked } = useApp()
  const isSetup = mode === 'setup'

  const [digits, setDigits]   = useState(['', '', '', ''])
  const [confirm, setConfirm] = useState(['', '', '', ''])
  const [step, setStep]       = useState('enter') // 'enter' | 'confirm'
  const [error, setError]     = useState('')
  const [shake, setShake]     = useState(false)

  const current = step === 'confirm' ? confirm : digits

  const triggerShake = (msg) => {
    setError(msg)
    setShake(true)
    setTimeout(() => { setShake(false); setError('') }, 600)
  }

  const handleKey = useCallback((val) => {
    const arr = [...current]

    if (val === '⌫') {
      // find last filled slot and clear it
      let last = -1
      for (let i = arr.length - 1; i >= 0; i--) { if (arr[i] !== '') { last = i; break } }
      if (last >= 0) {
        arr[last] = ''
        step === 'confirm' ? setConfirm([...arr]) : setDigits([...arr])
      }
      return
    }

    const empty = arr.findIndex(d => d === '')
    if (empty === -1) return
    arr[empty] = val
    step === 'confirm' ? setConfirm([...arr]) : setDigits([...arr])

    if (arr.every(d => d !== '')) {
      const code = arr.join('')
      if (isSetup) {
        if (step === 'enter') {
          setStep('confirm')
          return
        }
        if (code !== digits.join('')) {
          triggerShake('PINs do not match')
          setConfirm(['', '', '', ''])
          setDigits(['', '', '', ''])
          setStep('enter')
          return
        }
        savePin(code)
        onDone?.()
      } else {
        if (code !== pin) {
          triggerShake('Incorrect PIN')
          setDigits(['', '', '', ''])
          return
        }
        setUnlocked(true)
      }
    }
  }, [current, step, digits, isSetup, pin, savePin, setUnlocked, onDone])

  // Physical keyboard support
  useEffect(() => {
    const handler = (e) => {
      if (e.key >= '0' && e.key <= '9') handleKey(e.key)
      else if (e.key === 'Backspace') handleKey('⌫')
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [handleKey])

  const keys = ['1','2','3','4','5','6','7','8','9','','0','⌫']

  const wrapperClass = isSetup
    ? 'fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm'
    : 'fixed inset-0 z-50 flex items-center justify-center'

  return (
    <div className={wrapperClass} style={isSetup ? {} : { backgroundColor: 'var(--bg)' }}>
      <div className="flex flex-col items-center gap-7 w-full max-w-xs px-6">

        {/* Header */}
        <div className="text-center space-y-2">
          <div className="text-5xl">{isSetup ? '🔐' : '🔒'}</div>
          <h2 className="text-2xl font-bold">
            {isSetup ? (step === 'enter' ? 'Set PIN Lock' : 'Confirm PIN') : 'Enter PIN'}
          </h2>
          <p className="text-sm" style={{ color: 'var(--text2)' }}>
            {isSetup
              ? step === 'enter'
                ? 'Choose a 4-digit PIN to protect your dashboard'
                : 'Re-enter your PIN to confirm'
              : 'Enter your 4-digit PIN to continue'}
          </p>
        </div>

        {/* Dots */}
        <div className={`flex gap-5 ${shake ? 'animate-shake' : ''}`}>
          {(step === 'confirm' ? confirm : digits).map((d, i) => (
            <div key={i}
              className="w-5 h-5 rounded-full border-2 transition-all duration-150"
              style={{
                backgroundColor: d ? 'var(--primary)' : 'transparent',
                borderColor: d ? 'var(--primary)' : 'var(--border)',
                transform: d ? 'scale(1.2)' : 'scale(1)',
              }}
            />
          ))}
        </div>

        {error && (
          <p className="text-sm font-medium text-red-500 -mt-3">{error}</p>
        )}

        {/* Keypad */}
        <div className="grid grid-cols-3 gap-3 w-full">
          {keys.map((k, i) => (
            <button
              key={i}
              type="button"
              onClick={() => k && handleKey(k)}
              disabled={!k}
              className="h-16 rounded-2xl text-xl font-semibold transition-all active:scale-95"
              style={{
                backgroundColor: k ? 'var(--bg2)' : 'transparent',
                border: k ? '1px solid var(--border)' : 'none',
                color: k === '⌫' ? 'var(--primary)' : 'var(--text)',
                cursor: k ? 'pointer' : 'default',
                boxShadow: k ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
              }}
              onMouseEnter={e => { if (k) e.currentTarget.style.borderColor = 'var(--primary)' }}
              onMouseLeave={e => { if (k) e.currentTarget.style.borderColor = 'var(--border)' }}
            >
              {k}
            </button>
          ))}
        </div>

        {/* Cancel for setup mode */}
        {isSetup && (
          <button
            type="button"
            onClick={onDone}
            className="text-sm underline"
            style={{ color: 'var(--text3)' }}
          >
            Cancel
          </button>
        )}
      </div>
    </div>
  )
}
