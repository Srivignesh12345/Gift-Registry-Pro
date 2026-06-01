import { useState, useEffect } from 'react'
import { collection, addDoc, doc, updateDoc, serverTimestamp } from 'firebase/firestore'
import { db } from '../firebase'
import { useApp } from '../context/AppContext'
import DatePicker from './DatePicker'
import TimePicker from './TimePicker'

const RELATIONS = ['Uncle', 'Aunt', 'Cousin', 'Friend', 'Colleague', 'Neighbour', 'Brother', 'Sister', 'Parent', 'Other']
const SIDES = ['Bride Side', 'Groom Side', 'Common']
const empty = { name: '', mobile: '', relation: '', side: '', amount: '', date: '', time: '', notes: '' }

function PillSelect({ options, value, onChange }) {
  return (
    <div className="pill-group">
      {options.map(opt => (
        <button
          key={opt}
          type="button"
          className={`pill ${value === opt ? 'active' : ''}`}
          onClick={() => onChange(value === opt ? '' : opt)}
        >
          {opt}
        </button>
      ))}
    </div>
  )
}

export default function AddGift({ editGift = null, onEditDone = null }) {
  const isEdit = !!editGift
  const { user } = useApp()
  const [form, setForm] = useState(empty)
  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState(false)

  // Auto-fill current date & time for new entries
  useEffect(() => {
    if (editGift) {
      const d = editGift.date ? editGift.date.split('T') : ['', '']
      setForm({
        name:     editGift.name     || '',
        mobile:   editGift.mobile   || '',
        relation: editGift.relation || '',
        side:     editGift.side     || '',
        amount:   editGift.amount   || '',
        date:     d[0]              || '',
        time:     d[1]?.slice(0, 5) || '',
        notes:    editGift.notes    || '',
      })
    } else {
      const now = new Date()
      const date = now.toISOString().split('T')[0]
      const time = `${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`
      setForm({ ...empty, date, time })
    }
  }, [editGift])

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name || !form.amount || !form.relation) return
    setSaving(true)
    const payload = {
      name:     form.name,
      mobile:   form.mobile,
      relation: form.relation,
      side:     form.side,
      amount:   Number(form.amount),
      date:     form.date && form.time ? `${form.date}T${form.time}` : form.date || '',
      notes:    form.notes,
    }
    if (isEdit) {
      await updateDoc(doc(db, 'gifts', editGift.id), payload)
      setSaving(false)
      onEditDone?.()
    } else {
      await addDoc(collection(db, 'gifts'), { ...payload, userId: user.uid, createdAt: serverTimestamp() })
      setSaving(false)
      setSuccess(true)
      setForm(empty)
      setTimeout(() => setSuccess(false), 3000)
    }
  }

  return (
    <div className="flex flex-col items-center space-y-6">
      {!isEdit && (
        <div className="w-full max-w-xl text-center space-y-1">
          <h2 className="text-2xl font-bold">➕ Add Gift Entry</h2>
          <p className="text-sm" style={{ color: 'var(--text2)' }}>Record a new cash gift from a guest</p>
        </div>
      )}

      {success && (
        <div className="w-full max-w-xl bg-green-50 dark:bg-green-900/30 border border-green-300 dark:border-green-700 text-green-700 dark:text-green-300 rounded-xl px-4 py-3 text-sm text-center">
          ✅ Gift entry saved successfully!
        </div>
      )}

      <form onSubmit={handleSubmit} className="card w-full max-w-xl space-y-6 shadow-lg">

        {/* Name + Mobile */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-xs mb-1.5 block font-semibold" style={{ color: 'var(--text2)' }}>👤 Guest Name *</label>
            <input className="input" value={form.name} onChange={e => set('name', e.target.value)} placeholder="e.g. Kumar" required />
          </div>
          <div>
            <label className="text-xs mb-1.5 block font-semibold" style={{ color: 'var(--text2)' }}>📱 Mobile</label>
            <input className="input" value={form.mobile} onChange={e => set('mobile', e.target.value)} placeholder="9876543210" maxLength={10} />
          </div>
        </div>

        {/* Relation pills */}
        <div>
          <label className="text-xs mb-2 block font-semibold" style={{ color: 'var(--text2)' }}>🤝 Relation *</label>
          <PillSelect options={RELATIONS} value={form.relation} onChange={v => set('relation', v)} />
          {!form.relation && <p className="text-xs mt-1.5" style={{ color: 'var(--text3)' }}>Please select a relation</p>}
        </div>

        {/* Side pills */}
        <div>
          <label className="text-xs mb-2 block font-semibold" style={{ color: 'var(--text2)' }}>💒 Side</label>
          <PillSelect options={SIDES} value={form.side} onChange={v => set('side', v)} />
        </div>

        {/* Amount */}
        <div>
          <label className="text-xs mb-1.5 block font-semibold" style={{ color: 'var(--text2)' }}>💰 Amount (₹) *</label>
          <input className="input" type="number" min="1" value={form.amount} onChange={e => set('amount', e.target.value)} placeholder="5000" required />
        </div>

        {/* Date + Time — custom pickers */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-xs mb-1.5 block font-semibold" style={{ color: 'var(--text2)' }}>📅 Date</label>
            <DatePicker
              value={form.date}
              onChange={v => {
                const now = new Date()
                const time = `${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`
                set('date', v)
                if (!form.time) set('time', time)
              }}
            />
          </div>
          <div>
            <label className="text-xs mb-1.5 flex items-center gap-1.5 font-semibold" style={{ color: 'var(--text2)' }}>
              🕐 Time
              <span className="text-xs font-normal px-1.5 py-0.5 rounded-full" style={{ backgroundColor: 'rgba(124,58,237,0.12)', color: 'var(--primary)' }}>auto</span>
            </label>
            <TimePicker value={form.time} onChange={v => set('time', v)} />
          </div>
        </div>

        {/* Notes */}
        <div>
          <label className="text-xs mb-1.5 block font-semibold" style={{ color: 'var(--text2)' }}>📝 Notes</label>
          <textarea className="input resize-none" rows={2} value={form.notes} onChange={e => set('notes', e.target.value)} placeholder="Optional notes..." />
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          {isEdit && (
            <button type="button" className="btn-secondary flex-1 py-3" onClick={onEditDone}>Cancel</button>
          )}
          <button type="submit" className="btn-primary flex-1 py-3 text-base" disabled={saving}>
            {saving ? 'Saving...' : isEdit ? '✅ Update Gift' : '➕ Add Gift Entry'}
          </button>
        </div>
      </form>
    </div>
  )
}
