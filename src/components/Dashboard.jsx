import { useGifts } from '../hooks/useGifts'
import { useApp } from '../context/AppContext'
import { fmtDate } from '../utils/dateFormat'

function StatCard({ label, value, icon, bg }) {
  return (
    <div className="card flex flex-col items-center justify-center text-center gap-3 py-6">
      <div className={`text-4xl p-4 rounded-2xl ${bg}`}>{icon}</div>
      <div>
        <p className="text-sm" style={{ color: 'var(--text2)' }}>{label}</p>
        <p className="text-2xl font-bold mt-0.5">{value}</p>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const { gifts, loading } = useGifts()
  const { couple } = useApp()

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <p style={{ color: 'var(--text2)' }}>Loading...</p>
    </div>
  )

  const total = gifts.reduce((s, g) => s + g.amount, 0)
  const highest = gifts.length ? Math.max(...gifts.map(g => g.amount)) : 0
  const average = gifts.length ? Math.round(total / gifts.length) : 0
  const fmt = (n) => `₹${n.toLocaleString('en-IN')}`
  const recent = gifts.slice(0, 5)

  return (
    <div className="space-y-8">

      {/* Welcome Banner */}
      {couple && (
        <div
          className="rounded-2xl p-8 text-white text-center space-y-2 shadow-xl"
          style={{ background: 'linear-gradient(135deg, #7C3AED 0%, #EC4899 100%)' }}
        >
          <p className="text-xs font-semibold tracking-widest uppercase opacity-80">🎊 Congratulations</p>
          <h2 className="text-4xl font-bold">
            👰 {couple.bride} &amp; 🤵 {couple.groom}
          </h2>
          {couple.date && (
            <p className="text-sm opacity-75">
              💒 {fmtDate(couple.date)}
            </p>
          )}
          <p className="text-sm opacity-70 pt-1">Wishing you a lifetime of love, joy &amp; togetherness 💕</p>
        </div>
      )}

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard label="Total Guests"   value={gifts.length} icon="👥" bg="bg-violet-100 dark:bg-violet-900/40" />
        <StatCard label="Total Received" value={fmt(total)}   icon="💰" bg="bg-green-100 dark:bg-green-900/40" />
        <StatCard label="Highest Gift"   value={fmt(highest)} icon="🏆" bg="bg-yellow-100 dark:bg-yellow-900/40" />
        <StatCard label="Average Gift"   value={fmt(average)} icon="📊" bg="bg-pink-100 dark:bg-pink-900/40" />
      </div>

      {/* Recent Entries */}
      <div className="card">
        <h3 className="font-semibold text-base mb-4" style={{ color: 'var(--text2)' }}>Recent Entries</h3>
        {recent.length === 0 ? (
          <div className="text-center py-10">
            <p className="text-4xl mb-2">🎁</p>
            <p className="text-sm" style={{ color: 'var(--text3)' }}>No gifts added yet. Start adding entries!</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left border-b" style={{ borderColor: 'var(--border)', color: 'var(--text2)' }}>
                  <th className="pb-3 font-medium">Name</th>
                  <th className="pb-3 font-medium">Relation</th>
                  <th className="pb-3 font-medium">Amount</th>
                  <th className="pb-3 font-medium">Date</th>
                </tr>
              </thead>
              <tbody>
                {recent.map(g => (
                  <tr key={g.id} className="border-b transition-opacity hover:opacity-70" style={{ borderColor: 'var(--border)' }}>
                    <td className="py-3 font-medium">{g.name}</td>
                    <td className="py-3">
                      <span className="badge bg-violet-100 text-violet-700 dark:bg-violet-900/60 dark:text-violet-300">{g.relation}</span>
                    </td>
                    <td className="py-3 font-semibold text-green-600 dark:text-green-400">{fmt(g.amount)}</td>
                    <td className="py-3 text-xs" style={{ color: 'var(--text3)' }}>{fmtDate(g.date)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
