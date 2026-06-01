import { useState, useEffect } from 'react'
import { collection, onSnapshot, orderBy, query, where } from 'firebase/firestore'
import { db } from '../firebase'
import { useApp } from '../context/AppContext'

export function useGifts() {
  const { user } = useApp()
  const [gifts, setGifts]     = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) { setGifts([]); setLoading(false); return }

    const q = query(
      collection(db, 'gifts'),
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc')
    )
    const unsub = onSnapshot(q, (snap) => {
      setGifts(snap.docs.map(d => ({ id: d.id, ...d.data() })))
      setLoading(false)
    })
    return unsub
  }, [user])

  return { gifts, loading }
}
