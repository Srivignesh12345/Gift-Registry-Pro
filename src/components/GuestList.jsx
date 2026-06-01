import { useState } from 'react'
import { doc, deleteDoc } from 'firebase/firestore'
import { db } from '../firebase'
import { useGifts } from '../hooks/useGifts'
import { useApp } from '../context/AppContext'
import AddGift from './AddGift'
import { fmtDate } from '../utils/dateFormat'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import * as XLSX from 'xlsx'

const fmt = (n) => `₹${n.toLocaleString('en-IN')}`

function Highlight({ text, query }) {
  if (!query || !text) return <>{text || '—'}</>
  const idx = text.toLowerCase().indexOf(query.toLowerCase())
  if (idx === -1) return <>{text}</>
  return (
    <>
      {text.slice(0, idx)}
      <mark className="rounded px-0.5" style={{ backgroundColor: 'rgba(124,58,237,0.25)', color: 'var(--primary)' }}>
        {text.slice(idx, idx + query.length)}
      </mark>
      {text.slice(idx + query.length)}
    </>
  )
}

function printReceipt(g, couple) {
  const pdf = new jsPDF({ format: 'a6' })
  pdf.setFontSize(14)
  pdf.setFont('helvetica', 'bold')
  pdf.text('GiftRegistry Pro', 74, 14, { align: 'center' })
  if (couple) { pdf.setFontSize(9); pdf.setFont('helvetica', 'normal'); pdf.text(`${couple.bride} & ${couple.groom}`, 74, 20, { align: 'center' }) }
  pdf.setDrawColor(124, 58, 237)
  pdf.setLineWidth(0.5)
  pdf.line(10, 24, 138, 24)
  pdf.setFontSize(10); pdf.setFont('helvetica', 'normal')
  const rows = [
    ['Guest Name', g.name],
    ['Mobile', g.mobile || '—'],
    ['Relation', g.relation],
    ['Side', g.side || '—'],
    ['Amount', fmt(g.amount)],
    ['Date', fmtDate(g.date)],
    ['Notes', g.notes || '—'],
  ]
  autoTable(pdf, {
    startY: 28, body: rows, theme: 'plain',
    styles: { fontSize: 10, cellPadding: 2 },
    columnStyles: { 0: { fontStyle: 'bold', cellWidth: 35 } },
  })
  pdf.setFontSize(8); pdf.setTextColor(150)
  pdf.text('Thank you for your generous gift! 💕', 74, pdf.internal.pageSize.height - 8, { align: 'center' })
  pdf.save(`receipt-${g.name}.pdf`)
}

export default function GuestList() {
  const { gifts, loading } = useGifts()
  const { couple } = useApp()
  const [search, setSearch] = useState('')
  const [filterRelation, setFilterRelation] = useState('')
  const [filterMinAmount, setFilterMinAmount] = useState('')
  const [filterSide, setFilterSide] = useState('')
  const [editGift, setEditGift] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const relations = [...new Set(gifts.map(g => g.relation).filter(Boolean))]
  const sides = [...new Set(gifts.map(g => g.side).filter(Boolean))]

  const filtered = gifts.filter(g => {
    const q = search.toLowerCase()
    const matchSearch = !q || g.name?.toLowerCase().includes(q) || g.mobile?.includes(q) || g.relation?.toLowerCase().includes(q)
    const matchRelation = !filterRelation || g.relation === filterRelation
    const matchSide = !filterSide || g.side === filterSide
    const matchAmount = !filterMinAmount || g.amount >= Number(filterMinAmount)
    return matchSearch && matchRelation && matchSide && matchAmount
  })

  const confirmDelete = async () => {
    if (deleteTarget) await deleteDoc(doc(db, 'gifts', deleteTarget))
    setDeleteTarget(null)
  }

  const openWhatsApp = (g) => {
    const msg = encodeURIComponent(`Dear ${g.name}, thank you so much for your generous gift of ${fmt(g.amount)} on the occasion of ${couple ? `${couple.bride} & ${couple.groom}'s wedding` : 'our wedding'}. Your presence and blessings mean the world to us! 💕`)
    const num = g.mobile ? `91${g.mobile}` : ''
    window.open(`https://wa.me/${num}?text=${msg}`, '_blank')
  }

  const exportCSV = () => {
    const rows = [['Name','Mobile','Relation','Side','Amount','Date','Notes'],
      ...filtered.map(g => [g.name, g.mobile, g.relation, g.side, g.amount, fmtDate(g.date), g.notes])]
    const csv = rows.map(r => r.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'gifts.csv'; a.click()
  }

  const exportExcel = () => {
    const ws = XLSX.utils.json_to_sheet(filtered.map(g => ({ Name: g.name, Mobile: g.mobile, Relation: g.relation, Side: g.side, Amount: g.amount, Date: fmtDate(g.date), Notes: g.notes })))
    const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, 'Gifts'); XLSX.writeFile(wb, 'gifts.xlsx')
  }

  const exportPDF = () => {
    const pdf = new jsPDF()
    pdf.setFontSize(16); pdf.text('GiftRegistry Pro - Gift Report', 14, 15)
    pdf.setFontSize(10); pdf.text(`Total: ${fmt(filtered.reduce((s,g)=>s+g.amount,0))}  |  Guests: ${filtered.length}`, 14, 23)
    autoTable(pdf, { startY: 28, head: [['Name','Relation','Side','Amount','Date']], body: filtered.map(g=>[g.name,g.relation,g.side||'—',fmt(g.amount),fmtDate(g.date)]), styles:{fontSize:9}, headStyles:{fillColor:[124,58,237]} })
    pdf.save('gifts.pdf')
  }

  if (loading) return <div className="flex items-center justify-center h-64"><p style={{ color: 'var(--text2)' }}>Loading...</p></div>

  return (
    <div className="space-y-6">

      {/* Edit Modal */}
      {editGift && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="w-full max-w-xl my-auto">
            <div className="card shadow-2xl space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold">✏️ Edit Gift Entry</h3>
                <button onClick={() => setEditGift(null)} className="text-xl leading-none hover:opacity-60" style={{ color: 'var(--text2)' }}>✕</button>
              </div>
              <AddGift editGift={editGift} onEditDone={() => setEditGift(null)} />
            </div>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="card w-full max-w-sm shadow-2xl text-center space-y-5">
            <div className="text-5xl">🗑️</div>
            <div><h3 className="font-bold text-lg">Delete Entry?</h3><p className="text-sm mt-1" style={{ color: 'var(--text2)' }}>This action cannot be undone.</p></div>
            <div className="flex gap-3">
              <button className="btn-secondary flex-1" onClick={() => setDeleteTarget(null)}>Cancel</button>
              <button className="flex-1 py-2 rounded-xl font-semibold text-white bg-red-500 hover:bg-red-600 transition-all" onClick={confirmDelete}>Delete</button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-2xl font-bold">👥 Guest List</h2>
          <p className="text-sm mt-0.5" style={{ color: 'var(--text2)' }}>{filtered.length} entries · Total: {fmt(filtered.reduce((s,g)=>s+g.amount,0))}</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <button onClick={exportCSV}   className="btn-secondary text-xs">⬇ CSV</button>
          <button onClick={exportExcel} className="btn-secondary text-xs">⬇ Excel</button>
          <button onClick={exportPDF}   className="btn-secondary text-xs">⬇ PDF</button>
        </div>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <input className="input text-sm" placeholder="🔍 Search name / mobile" value={search} onChange={e => setSearch(e.target.value)} />
          <select className="input text-sm" value={filterRelation} onChange={e => setFilterRelation(e.target.value)}>
            <option value="">All Relations</option>
            {relations.map(r => <option key={r}>{r}</option>)}
          </select>
          <select className="input text-sm" value={filterSide} onChange={e => setFilterSide(e.target.value)}>
            <option value="">All Sides</option>
            {sides.map(s => <option key={s}>{s}</option>)}
          </select>
          <input className="input text-sm" type="number" placeholder="Min Amount ₹" value={filterMinAmount} onChange={e => setFilterMinAmount(e.target.value)} />
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-x-auto p-0">
        {filtered.length === 0 ? (
          <div className="text-center py-16"><p className="text-4xl mb-2">🔍</p><p className="text-sm" style={{ color: 'var(--text3)' }}>No results found.</p></div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left border-b" style={{ borderColor: 'var(--border)', color: 'var(--text2)', backgroundColor: 'var(--bg)' }}>
                <th className="px-4 py-3 font-medium">#</th>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Mobile</th>
                <th className="px-4 py-3 font-medium">Relation</th>
                <th className="px-4 py-3 font-medium">Side</th>
                <th className="px-4 py-3 font-medium">Amount</th>
                <th className="px-4 py-3 font-medium">Date</th>
                <th className="px-4 py-3 font-medium">Notes</th>
                <th className="px-4 py-3 font-medium text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((g, i) => (
                <tr key={g.id} className="border-b hover:opacity-80 transition-opacity" style={{ borderColor: 'var(--border)' }}>
                  <td className="px-4 py-3" style={{ color: 'var(--text3)' }}>{i + 1}</td>
                  <td className="px-4 py-3 font-medium"><Highlight text={g.name} query={search} /></td>
                  <td className="px-4 py-3" style={{ color: 'var(--text2)' }}><Highlight text={g.mobile} query={search} /></td>
                  <td className="px-4 py-3">
                    <span className="badge bg-violet-100 text-violet-700 dark:bg-violet-900/60 dark:text-violet-300">
                      <Highlight text={g.relation} query={search} />
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs" style={{ color: 'var(--text2)' }}>{g.side || '—'}</td>
                  <td className="px-4 py-3 font-semibold text-green-600 dark:text-green-400">{fmt(g.amount)}</td>
                  <td className="px-4 py-3 text-xs" style={{ color: 'var(--text3)' }}>{fmtDate(g.date)}</td>
                  <td className="px-4 py-3 text-xs max-w-[100px] truncate" style={{ color: 'var(--text3)' }}>{g.notes || '—'}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-center gap-1.5 flex-wrap">
                      <button onClick={() => setEditGift(g)} className="text-xs font-medium px-2 py-1.5 rounded-lg transition-all" style={{ backgroundColor: 'var(--bg)', color: 'var(--primary)', border: '1px solid var(--primary)' }}>✏️</button>
                      <button onClick={() => openWhatsApp(g)} className="text-xs font-medium px-2 py-1.5 rounded-lg transition-all text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20" style={{ border: '1px solid #16A34A' }} title="Send WhatsApp Thank You">💬</button>
                      <button onClick={() => printReceipt(g, couple)} className="text-xs font-medium px-2 py-1.5 rounded-lg transition-all" style={{ border: '1px solid var(--border)', color: 'var(--text2)' }} title="Print Receipt">🖨️</button>
                      <button onClick={() => setDeleteTarget(g.id)} className="text-xs font-medium px-2 py-1.5 rounded-lg transition-all text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20" style={{ border: '1px solid #EF4444' }}>🗑</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
