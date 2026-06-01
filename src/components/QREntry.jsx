import { useEffect, useRef, useState } from 'react'
import QRCode from 'qrcode'
import { collection, addDoc, serverTimestamp } from 'firebase/firestore'
import { db } from '../firebase'
import { useApp } from '../context/AppContext'

const RELATIONS = ['Uncle', 'Aunt', 'Cousin', 'Friend', 'Colleague', 'Neighbour', 'Brother', 'Sister', 'Parent', 'Other']
const empty = { name: '', relation: '', amount: '' }

export default function QREntry() {
  const canvasRef = useRef()
  const [qrUrl, setQrUrl] = useState('')
  const [form, setForm] = useState(empty)
  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState(false)
  const { dark } = useApp()

  useEffect(() => {
    const url = `${window.location.origin}/qr`
    setQrUrl(url)
    QRCode.toCanvas(canvasRef.current, url, {
      width: 200,
      color: {
        dark: dark ? '#ffffff' : '#111827',
        light: dark ? '#111827' : '#ffffff',
      },
    })
  }, [dark])

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name || !form.amount || !form.relation) return
    setSaving(true)
    await addDoc(collection(db, 'gifts'), {
      ...form,
      amount: Number(form.amount),
      date: new Date().toISOString(),
      createdAt: serverTimestamp(),
    })
    setSaving(false)
    setSuccess(true)
    setForm(empty)
    setTimeout(() => setSuccess(false), 3000)
  }

  const downloadQR = () => {
    const link = document.createElement('a')
    link.download = 'gift-entry-qr.png'
    link.href = canvasRef.current.toDataURL()
    link.click()
  }

  return (
    <div className="flex flex-col items-center space-y-6">
      <div className="w-full max-w-2xl text-center space-y-1">
        <h2 className="text-2xl font-bold">📱 QR Entry Mode</h2>
        <p className="text-sm" style={{ color: 'var(--text2)' }}>Share the QR code with volunteers for quick gift entry</p>
      </div>

      <div className="w-full max-w-2xl flex flex-col md:flex-row gap-6 items-start justify-center">

        {/* QR Code */}
        <div className="card flex flex-col items-center gap-4 flex-1 shadow-lg">
          <p className="text-sm font-medium" style={{ color: 'var(--text2)' }}>Scan to open entry form</p>
          <div className="p-3 rounded-2xl border" style={{ borderColor: 'var(--border)', backgroundColor: dark ? '#111827' : '#fff' }}>
            <canvas ref={canvasRef} className="rounded-xl block" />
          </div>
          <p className="text-xs break-all text-center max-w-[200px]" style={{ color: 'var(--text3)' }}>{qrUrl}</p>
          <button onClick={downloadQR} className="btn-secondary text-sm w-full">⬇ Download QR</button>
        </div>

        {/* Quick Entry Form */}
        <div className="card flex-1 space-y-4 shadow-lg">
          <h3 className="font-semibold" style={{ color: 'var(--text)' }}>Quick Entry Form</h3>
          {success && (
            <div className="bg-green-50 dark:bg-green-900/30 border border-green-300 dark:border-green-700 text-green-700 dark:text-green-300 rounded-xl px-3 py-2 text-sm text-center">
              ✅ Saved! Dashboard updated.
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="text-xs mb-1 block font-medium" style={{ color: 'var(--text2)' }}>👤 Guest Name *</label>
              <input className="input" value={form.name} onChange={e => set('name', e.target.value)} placeholder="Kumar" required />
            </div>
            <div>
              <label className="text-xs mb-1 block font-medium" style={{ color: 'var(--text2)' }}>🤝 Relation *</label>
              <select className="input" value={form.relation} onChange={e => set('relation', e.target.value)} required>
                <option value="">Select</option>
                {RELATIONS.map(r => <option key={r}>{r}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs mb-1 block font-medium" style={{ color: 'var(--text2)' }}>💰 Amount (₹) *</label>
              <input className="input" type="number" min="1" value={form.amount} onChange={e => set('amount', e.target.value)} placeholder="5000" required />
            </div>
            <button type="submit" className="btn-primary w-full py-3" disabled={saving}>
              {saving ? 'Saving...' : '✅ Submit Gift'}
            </button>
          </form>
        </div>

      </div>
    </div>
  )
}
