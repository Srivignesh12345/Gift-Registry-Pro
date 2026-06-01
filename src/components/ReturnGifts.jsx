import { useState, useEffect } from 'react'
import { useGifts } from '../hooks/useGifts'
import { fmtDate } from '../utils/dateFormat'

const STORE_KEY = 'returnGifts'
const fmt = (n) => `₹${Number(n).toLocaleString('en-IN')}`

export default function ReturnGifts() {
  const { gifts } = useGifts()
  const [returns, setReturns] = useState(() => {
    try { return JSON.parse(localStorage.getItem(STORE_KEY)) || [] } catch { return [] }
  })
  const [form, setForm] = useState({ name: '', event: '', amount: '', date: '', notes: '' })
  const [search, setSearch] = useState('')
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    localStorage.setItem(STORE_KEY, JSON.stringify(returns))
  }, [returns])

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleAdd = (e) => {
    e.preventDefault()
    if (!form.name || !form.amount) return
    setReturns(r => [...r, { ...form, id: Date.now().toString() }])
    setForm({ name: '', event: '', amount: '', date: '', notes: '' })
    setSuccess(true)
    setTimeout(() => setSuccess(false), 2500)
  }

  const handleDelete = (id) => setReturns(r => r.filter(x => x.id !== id))

  // Cross-reference: find matching gift giver from our wedding
  const findGift = (name) => gifts.find(g => g.name.toLowerCase() === name.toLowerCase())

  const filtered = returns.filter(r =>
    !search || r.name.toLowerCase().includes(search.toLowerCase()) || r.event?.toLowerCase().includes(search.toLowerCase())
  )

  const totalOwed = returns.reduce((s, r) => s + Number(r.amount), 0)

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">🔄 Return Gift Tracker</h2>
        <p className="text-sm mt-0.5" style={{ color: 'var(--text2)' }}>Track gifts you need to return at future functions</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">

        {/* Add form */}
        <div className="card shadow-lg space-y-4">
          <h3 className="font-semibold" style={{ color: 'var(--text2)' }}>Add Return Obligation</h3>
          {success && (
            <div className="bg-green-50 dark:bg-green-900/30 border border-green-300 dark:border-green-700 text-green-700 dark:text-green-300 rounded-xl px-3 py-2 text-sm text-center">
              ✅ Added successfully!
            </div>
          )}
          <form onSubmit={handleAdd} className="space-y-3">
            <div>
              <label className="text-xs mb-1 block font-semibold" style={{ color: 'var(--text2)' }}>👤 Person Name *</label>
              <input className="input" value={form.name} onChange={e => set('name', e.target.value)} placeholder="e.g. Kumar" required />
            </div>
            <div>
              <label className="text-xs mb-1 block font-semibold" style={{ color: 'var(--text2)' }}>🎉 Their Event</label>
              <input className="input" value={form.event} onChange={e => set('event', e.target.value)} placeholder="e.g. Kumar's daughter's wedding" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs mb-1 block font-semibold" style={{ color: 'var(--text2)' }}>💰 Amount (₹) *</label>
                <input className="input" type="number" min="1" value={form.amount} onChange={e => set('amount', e.target.value)} placeholder="5000" required />
              </div>
              <div>
                <label className="text-xs mb-1 block font-semibold" style={{ color: 'var(--text2)' }}>📅 Event Date</label>
                <input className="input" type="date" value={form.date} onChange={e => set('date', e.target.value)} />
              </div>
            </div>
            <div>
              <label className="text-xs mb-1 block font-semibold" style={{ color: 'var(--text2)' }}>📝 Notes</label>
              <input className="input" value={form.notes} onChange={e => set('notes', e.target.value)} placeholder="Optional..." />
            </div>
            <button type="submit" className="btn-primary w-full py-2.5">➕ Add Obligation</button>
          </form>
        </div>

        {/* Summary */}
        <div className="space-y-4">
          <div className="card text-center shadow">
            <p className="text-sm" style={{ color: 'var(--text2)' }}>Total Return Obligations</p>
            <p className="text-3xl font-bold mt-1" style={{ color: 'var(--primary)' }}>{fmt(totalOwed)}</p>
            <p className="text-xs mt-1" style={{ color: 'var(--text3)' }}>{returns.length} people</p>
          </div>

          <input className="input text-sm" placeholder="🔍 Search by name or event" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>

      {/* List */}
      {filtered.length > 0 && (
        <div className="card overflow-x-auto p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left border-b" style={{ borderColor: 'var(--border)', color: 'var(--text2)', backgroundColor: 'var(--bg)' }}>
                <th className="px-5 py-3 font-medium">Name</th>
                <th className="px-5 py-3 font-medium">Event</th>
                <th className="px-5 py-3 font-medium">They Gave Us</th>
                <th className="px-5 py-3 font-medium">Return Amount</th>
                <th className="px-5 py-3 font-medium">Date</th>
                <th className="px-5 py-3 font-medium">Notes</th>
                <th className="px-5 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(r => {
                const matched = findGift(r.name)
                return (
                  <tr key={r.id} className="border-b hover:opacity-80 transition-opacity" style={{ borderColor: 'var(--border)' }}>
                    <td className="px-5 py-3 font-medium">{r.name}</td>
                    <td className="px-5 py-3 text-xs" style={{ color: 'var(--text2)' }}>{r.event || '—'}</td>
                    <td className="px-5 py-3">
                      {matched
                        ? <span className="badge bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300">{fmt(matched.amount)}</span>
                        : <span className="text-xs" style={{ color: 'var(--text3)' }}>—</span>}
                    </td>
                    <td className="px-5 py-3 font-semibold" style={{ color: 'var(--primary)' }}>{fmt(r.amount)}</td>
                    <td className="px-5 py-3 text-xs" style={{ color: 'var(--text3)' }}>{fmtDate(r.date)}</td>
                    <td className="px-5 py-3 text-xs max-w-[120px] truncate" style={{ color: 'var(--text3)' }}>{r.notes || '—'}</td>
                    <td className="px-5 py-3">
                      <button onClick={() => handleDelete(r.id)} className="text-red-400 hover:text-red-600 transition-colors">🗑</button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {filtered.length === 0 && (
        <div className="text-center py-16">
          <p className="text-4xl mb-2">🔄</p>
          <p className="text-sm" style={{ color: 'var(--text3)' }}>No return obligations added yet.</p>
        </div>
      )}
    </div>
  )
}
