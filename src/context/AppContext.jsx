import { createContext, useContext, useState, useEffect } from 'react'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { auth } from '../firebase'

const AppCtx = createContext()

export function AppProvider({ children }) {
  const [dark, setDark]       = useState(false)
  const [online, setOnline]   = useState(navigator.onLine)
  const [user, setUser]       = useState(null)
  const [authLoading, setAuthLoading] = useState(true)

  // Per-user couple stored with uid key
  const [couple, setCouple] = useState(null)

  const [pin, setPin]           = useState(null)
  const [unlocked, setUnlocked] = useState(false)

  // Listen to Firebase auth state
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u)
      setAuthLoading(false)
      if (u) {
        // Load couple & pin scoped to this user
        try {
          const c = JSON.parse(localStorage.getItem(`couple_${u.uid}`))
          setCouple(c || null)
        } catch { setCouple(null) }
        const p = localStorage.getItem(`pin_${u.uid}`)
        setPin(p || null)
        setUnlocked(false)
      } else {
        setCouple(null)
        setPin(null)
        setUnlocked(false)
      }
    })
    return unsub
  }, [])

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
  }, [dark])

  useEffect(() => {
    const on  = () => setOnline(true)
    const off = () => setOnline(false)
    window.addEventListener('online', on)
    window.addEventListener('offline', off)
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off) }
  }, [])

  const saveCouple = (data) => {
    setCouple(data)
    if (user) localStorage.setItem(`couple_${user.uid}`, JSON.stringify(data))
  }

  const savePin = (p) => {
    setPin(p)
    if (user) localStorage.setItem(`pin_${user.uid}`, p)
    setUnlocked(true)
  }

  const removePin = () => {
    setPin(null)
    if (user) localStorage.removeItem(`pin_${user.uid}`)
    setUnlocked(false)
  }

  const logout = () => signOut(auth)

  return (
    <AppCtx.Provider value={{
      dark, setDark,
      online,
      user, authLoading, logout,
      couple, saveCouple,
      pin, savePin, removePin, unlocked, setUnlocked,
    }}>
      {children}
    </AppCtx.Provider>
  )
}

export const useApp = () => useContext(AppCtx)
