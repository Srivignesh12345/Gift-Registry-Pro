import { useState } from 'react'
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  updateProfile,
} from 'firebase/auth'
import { auth } from '../firebase'

export default function AuthScreen() {
  const [tab, setTab]       = useState('login') // 'login' | 'register' | 'reset'
  const [name, setName]     = useState('')
  const [email, setEmail]   = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading]   = useState(false)
  const [error, setError]       = useState('')
  const [resetSent, setResetSent] = useState(false)
  const [showPass, setShowPass]   = useState(false)

  const clearError = () => setError('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      if (tab === 'login') {
        await signInWithEmailAndPassword(auth, email, password)
      } else if (tab === 'register') {
        if (!name.trim()) { setError('Please enter your name'); setLoading(false); return }
        const cred = await createUserWithEmailAndPassword(auth, email, password)
        await updateProfile(cred.user, { displayName: name.trim() })
      } else {
        await sendPasswordResetEmail(auth, email)
        setResetSent(true)
      }
    } catch (err) {
      const msgs = {
        'auth/user-not-found':       'No account found with this email.',
        'auth/wrong-password':       'Incorrect password.',
        'auth/email-already-in-use': 'This email is already registered.',
        'auth/weak-password':        'Password must be at least 6 characters.',
        'auth/invalid-email':        'Please enter a valid email address.',
        'auth/invalid-credential':   'Incorrect email or password.',
        'auth/too-many-requests':    'Too many attempts. Please try again later.',
        'auth/missing-email':        'Please enter your email address.',
        'auth/network-request-failed': 'Network error. Check your internet connection.',
      }
      setError(msgs[err.code] || `Error: ${err.code} — ${err.message}`)
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ backgroundColor: 'var(--bg)' }}>
      <div className="w-full max-w-md space-y-6">

        {/* Header */}
        <div className="text-center space-y-2">
          <div className="text-6xl">💍</div>
          <h1 className="text-3xl font-bold" style={{ color: 'var(--primary)' }}>GiftRegistry Pro</h1>
          <p className="text-sm" style={{ color: 'var(--text2)' }}>Marriage Cash Gift Management</p>
        </div>

        <div className="card shadow-xl space-y-5">

          {/* Tabs */}
          {tab !== 'reset' && (
            <div className="flex rounded-xl overflow-hidden border" style={{ borderColor: 'var(--border)' }}>
              {['login', 'register'].map(t => (
                <button
                  key={t}
                  onClick={() => { setTab(t); clearError() }}
                  className="flex-1 py-2.5 text-sm font-semibold transition-all capitalize"
                  style={{
                    backgroundColor: tab === t ? 'var(--primary)' : 'var(--bg)',
                    color: tab === t ? '#fff' : 'var(--text2)',
                  }}
                >
                  {t === 'login' ? '🔑 Sign In' : '✨ Register'}
                </button>
              ))}
            </div>
          )}

          {/* Reset sent confirmation */}
          {resetSent ? (
            <div className="text-center space-y-4 py-4">
              <div className="text-5xl">📧</div>
              <p className="font-semibold">Reset email sent!</p>
              <p className="text-sm" style={{ color: 'var(--text2)' }}>Check your inbox and follow the link to reset your password.</p>
              <button onClick={() => { setTab('login'); setResetSent(false) }} className="btn-primary w-full">Back to Sign In</button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">

              {tab === 'reset' && (
                <div className="text-center space-y-1 pb-1">
                  <p className="font-semibold">Reset Password</p>
                  <p className="text-xs" style={{ color: 'var(--text2)' }}>Enter your email to receive a reset link</p>
                </div>
              )}

              {tab === 'register' && (
                <div>
                  <label className="text-xs mb-1.5 block font-semibold" style={{ color: 'var(--text2)' }}>👤 Your Name *</label>
                  <input className="input" value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Ravi Kumar" required />
                </div>
              )}

              <div>
                <label className="text-xs mb-1.5 block font-semibold" style={{ color: 'var(--text2)' }}>📧 Email *</label>
                <input className="input" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required />
              </div>

              {tab !== 'reset' && (
                <div>
                  <label className="text-xs mb-1.5 block font-semibold" style={{ color: 'var(--text2)' }}>🔒 Password *</label>
                  <div className="relative">
                    <input
                      className="input pr-10"
                      type={showPass ? 'text' : 'password'}
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      placeholder={tab === 'register' ? 'Min 6 characters' : '••••••••'}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass(s => !s)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-sm"
                      style={{ color: 'var(--text3)' }}
                    >
                      {showPass ? '🙈' : '👁️'}
                    </button>
                  </div>
                </div>
              )}

              {error && (
                <div className="text-sm text-red-500 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl px-3 py-2">
                  ⚠️ {error}
                </div>
              )}

              <button type="submit" className="btn-primary w-full py-3 text-base" disabled={loading}>
                {loading ? 'Please wait...' : tab === 'login' ? '🔑 Sign In' : tab === 'register' ? '✨ Create Account' : '📧 Send Reset Link'}
              </button>

              {tab === 'login' && (
                <button type="button" onClick={() => { setTab('reset'); clearError() }} className="w-full text-xs text-center underline" style={{ color: 'var(--text3)' }}>
                  Forgot password?
                </button>
              )}

              {tab === 'reset' && (
                <button type="button" onClick={() => { setTab('login'); clearError() }} className="w-full text-xs text-center underline" style={{ color: 'var(--text3)' }}>
                  ← Back to Sign In
                </button>
              )}
            </form>
          )}
        </div>

        <p className="text-center text-xs" style={{ color: 'var(--text3)' }}>
          Each account has its own private gift data 🔒
        </p>
      </div>
    </div>
  )
}
