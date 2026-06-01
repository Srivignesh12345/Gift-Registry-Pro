import { useGifts } from '../hooks/useGifts'

const medals = ['🥇', '🥈', '🥉']
const fmt = (n) => `₹${n.toLocaleString('en-IN')}`

const rowStyle = (i) => {
  if (i === 0) return { background: 'linear-gradient(90deg, #FEF9C3, #FDE68A)', color: '#78350F' }
  if (i === 1) return { background: 'linear-gradient(90deg, #F3F4F6, #E5E7EB)', color: '#374151' }
  if (i === 2) return { background: 'linear-gradient(90deg, #FFEDD5, #FED7AA)', color: '#7C2D12' }
  return {}
}

export default function Leaderboard() {
  const { gifts, loading } = useGifts()

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <p style={{ color: 'var(--text2)' }}>Loading...</p>
    </div>
  )

  const sorted = [...gifts].sort((a, b) => b.amount - a.amount)

  return (
    <div className="flex flex-col items-center space-y-6">
      <div className="w-full max-w-xl text-center space-y-1">
        <h2 className="text-2xl font-bold">🏆 Leaderboard</h2>
        <p className="text-sm" style={{ color: 'var(--text2)' }}>Top gift contributors ranked by amount</p>
      </div>

      <div className="card w-full max-w-xl space-y-3 shadow-lg">
        {sorted.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-4xl mb-2">🏆</p>
            <p className="text-sm" style={{ color: 'var(--text3)' }}>No entries yet.</p>
          </div>
        ) : sorted.map((g, i) => (
          <div
            key={g.id}
            className="flex items-center justify-between px-4 py-3 rounded-xl transition-opacity hover:opacity-80"
            style={i < 3 ? rowStyle(i) : { backgroundColor: 'var(--bg)', color: 'var(--text)' }}
          >
            <div className="flex items-center gap-3">
              <span className="text-2xl w-9 text-center">{medals[i] || <span className="text-sm font-bold" style={{ color: 'var(--text3)' }}>#{i + 1}</span>}</span>
              <div>
                <p className="font-semibold">{g.name}</p>
                <p className="text-xs opacity-70">{g.relation}{g.side ? ` · ${g.side}` : ''}</p>
              </div>
            </div>
            <span className="font-bold text-lg text-green-700 dark:text-green-400">{fmt(g.amount)}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
