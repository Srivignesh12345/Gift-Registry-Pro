import { useState } from 'react'
import { BrowserRouter, Routes, Route, NavLink, useNavigate } from 'react-router-dom'
import { AppProvider, useApp } from './context/AppContext'
import { fmtDate } from './utils/dateFormat'
import DatePicker from './components/DatePicker'
import Dashboard from './components/Dashboard'
import AddGift from './components/AddGift'
import GuestList from './components/GuestList'
import Analytics from './components/Analytics'
import QREntry from './components/QREntry'
import Leaderboard from './components/Leaderboard'
import ReturnGifts from './components/ReturnGifts'
import PinLock from './components/PinLock'
import AuthScreen from './components/AuthScreen'

const navItems = [
  { to: '/',            label: '🏠 Dashboard',    end: true },
  { to: '/add',         label: '➕ Add Gift'               },
  { to: '/guests',      label: '👥 Guests'                 },
  { to: '/analytics',   label: '📊 Analytics'              },
  { to: '/leaderboard', label: '🏆 Leaderboard'            },
  { to: '/returns',     label: '🔄 Return Gifts'           },
  { to: '/qr',          label: '📱 QR Entry'               },
]

function CoupleModal({ onSave }) {
  const [bride, setBride] = useState('')
  const [groom, setGroom] = useState('')
  const [date, setDate] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!bride || !groom) return
    onSave({ bride, groom, date })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="card w-full max-w-md mx-4 space-y-6 shadow-2xl">
        <div className="text-center space-y-2">
          <div className="text-5xl">💍</div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--primary)' }}>Congratulations!</h1>
          <p className="text-sm" style={{ color: 'var(--text2)' }}>Wishing you a lifetime of love, laughter, and happiness together. 🎉</p>
        </div>
        <div className="border-t" style={{ borderColor: 'var(--border)' }} />
        <form onSubmit={handleSubmit} className="space-y-4">
          <p className="text-sm font-semibold" style={{ color: 'var(--text2)' }}>Enter the couple's details to get started</p>
          <div>
            <label className="text-xs mb-1 block" style={{ color: 'var(--text2)' }}>👰 Bride's Name *</label>
            <input className="input" value={bride} onChange={e => setBride(e.target.value)} placeholder="e.g. Priya" required />
          </div>
          <div>
            <label className="text-xs mb-1 block" style={{ color: 'var(--text2)' }}>🤵 Groom's Name *</label>
            <input className="input" value={groom} onChange={e => setGroom(e.target.value)} placeholder="e.g. Ravi" required />
          </div>
          <div>
            <label className="text-xs mb-1 block" style={{ color: 'var(--text2)' }}>📅 Wedding Date</label>
            <DatePicker value={date} onChange={setDate} placeholder="DD / MM / YYYY" />
          </div>
          <button type="submit" className="btn-primary w-full text-base py-3">🎊 Let's Begin!</button>
        </form>
      </div>
    </div>
  )
}

function SidebarContent({ onNavClick, setEditCouple }) {
  const { dark, setDark, couple, pin, savePin, removePin, setUnlocked, user, logout } = useApp()
  const [showPinSetup, setShowPinSetup] = useState(false)

  const initials = user?.displayName
    ? user.displayName.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
    : user?.email?.[0]?.toUpperCase() || '?'

  return (
    <div className="flex flex-col h-full p-5 gap-1">
      {/* Brand + theme */}
      <div className="mb-5 px-1 space-y-1.5">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-bold" style={{ color: 'var(--primary)' }}>💍 GiftRegistry</h1>
          <button onClick={() => setDark(d => !d)} className="text-lg leading-none p-1 rounded-lg transition-all hover:opacity-70" title={dark ? 'Light mode' : 'Dark mode'}>
            {dark ? '☀️' : '🌙'}
          </button>
        </div>

        {/* User info */}
        <div className="flex items-center gap-2 mt-2 p-2 rounded-xl" style={{ backgroundColor: 'var(--bg)' }}>
          <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold text-white shrink-0"
            style={{ background: 'linear-gradient(135deg,#7C3AED,#EC4899)' }}>
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold truncate">{user?.displayName || 'User'}</p>
            <p className="text-xs truncate" style={{ color: 'var(--text3)' }}>{user?.email}</p>
          </div>
        </div>

        {couple && (
          <>
            <p className="text-sm font-semibold truncate" style={{ color: 'var(--text)' }}>👰 {couple.bride} &amp; 🤵 {couple.groom}</p>
            {couple.date && <p className="text-sm" style={{ color: 'var(--text3)' }}>📅 {fmtDate(couple.date)}</p>}
            <button onClick={() => setEditCouple(true)} className="text-sm underline" style={{ color: 'var(--text3)' }}>✏️ Edit</button>
          </>
        )}
      </div>

      <div className="border-b mb-2" style={{ borderColor: 'var(--border)' }} />

      {/* Nav */}
      {navItems.map(({ to, label, end }) => (
        <NavLink key={to} to={to} end={end} onClick={onNavClick}
          className={({ isActive }) => `px-3 py-2.5 rounded-xl text-base font-medium transition-all ${isActive ? 'text-white' : 'hover:opacity-80'}`}
          style={({ isActive }) => isActive ? { backgroundColor: 'var(--primary)' } : { color: 'var(--text2)' }}
        >
          {label}
        </NavLink>
      ))}

      {/* PIN + Sign out */}
      <div className="mt-auto pt-4 border-t space-y-2" style={{ borderColor: 'var(--border)' }}>
        {pin ? (
          <div className="flex gap-2">
            <button
              onClick={() => setUnlocked(false)}
              className="flex-1 text-xs py-2 rounded-xl font-medium transition-all"
              style={{ backgroundColor: 'var(--bg)', border: '1px solid var(--border)', color: 'var(--text2)' }}
            >
              🔒 Lock Now
            </button>
            <button
              onClick={removePin}
              className="flex-1 text-xs py-2 rounded-xl font-medium text-red-500 transition-all"
              style={{ border: '1px solid #EF4444' }}
            >
              Remove PIN
            </button>
          </div>
        ) : (
          <button
            onClick={() => setShowPinSetup(true)}
            className="w-full text-xs py-2 rounded-xl font-medium transition-all"
            style={{ backgroundColor: 'var(--bg)', border: '1px solid var(--border)', color: 'var(--text2)' }}
          >
            🔐 Set PIN Lock
          </button>
        )}
        <button
          onClick={logout}
          className="w-full text-xs py-2 rounded-xl font-medium text-red-500 transition-all"
          style={{ border: '1px solid #EF4444' }}
        >
          🚪 Sign Out
        </button>
      </div>

      {showPinSetup && <PinLock mode="setup" onDone={() => setShowPinSetup(false)} />}
    </div>
  )
}

function Layout() {
  const { couple, saveCouple, pin, unlocked, online, user, authLoading } = useApp()
  const [editCouple, setEditCouple] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  // Auth loading spinner
  if (authLoading) return (
    <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'var(--bg)' }}>
      <div className="text-center space-y-3">
        <div className="text-5xl animate-pulse">💍</div>
        <p className="text-sm" style={{ color: 'var(--text2)' }}>Loading...</p>
      </div>
    </div>
  )

  // Not logged in → show auth screen
  if (!user) return <AuthScreen />

  if (!couple || editCouple) {
    return <CoupleModal onSave={(data) => { saveCouple(data); setEditCouple(false) }} />
  }

  if (pin && !unlocked) return <PinLock />

  return (
    <div className="flex min-h-screen">

      {/* Offline banner */}
      {!online && (
        <div className="fixed top-0 left-0 right-0 z-50 text-center text-sm py-2 font-semibold text-white" style={{ backgroundColor: '#EF4444' }}>
          📡 You're offline — changes will sync when reconnected
        </div>
      )}

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/40 z-20 md:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar — fixed on desktop, drawer on mobile */}
      <aside className={`sidebar fixed top-0 left-0 h-full w-64 z-30 overflow-y-auto transition-transform duration-300
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0`}
        style={{ marginTop: online ? 0 : '2.25rem' }}
      >
        <SidebarContent onNavClick={() => setSidebarOpen(false)} setEditCouple={setEditCouple} />
      </aside>

      {/* Main */}
      <main className="flex-1 md:ml-64 p-4 md:p-8" style={{ marginTop: online ? 0 : '2.25rem' }}>
        {/* Mobile top bar */}
        <div className="flex items-center gap-3 mb-6 md:hidden">
          <button onClick={() => setSidebarOpen(true)} className="p-2 rounded-xl" style={{ backgroundColor: 'var(--bg2)', border: '1px solid var(--border)' }}>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ color: 'var(--text)' }}>
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <h1 className="text-base font-bold" style={{ color: 'var(--primary)' }}>💍 GiftRegistry</h1>
        </div>

        <div className="max-w-5xl mx-auto">
          <Routes>
            <Route path="/"            element={<Dashboard />} />
            <Route path="/add"         element={<AddGift />} />
            <Route path="/guests"      element={<GuestList />} />
            <Route path="/analytics"   element={<Analytics />} />
            <Route path="/leaderboard" element={<Leaderboard />} />
            <Route path="/returns"     element={<ReturnGifts />} />
            <Route path="/qr"          element={<QREntry />} />
          </Routes>
        </div>
      </main>
    </div>
  )
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Layout />
      </BrowserRouter>
    </AppProvider>
  )
}
