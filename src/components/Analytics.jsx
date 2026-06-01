import { Pie, Bar, Doughnut } from 'react-chartjs-2'
import {
  Chart as ChartJS, ArcElement, Tooltip, Legend,
  CategoryScale, LinearScale, BarElement, Title
} from 'chart.js'
import { useGifts } from '../hooks/useGifts'
import { useApp } from '../context/AppContext'

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title)

const COLORS = ['#7C3AED','#EC4899','#10B981','#F59E0B','#3B82F6','#EF4444','#8B5CF6','#06B6D4']

export default function Analytics() {
  const { gifts, loading } = useGifts()
  const { dark } = useApp()

  const labelColor = dark ? '#9CA3AF' : '#6B7280'
  const gridColor  = dark ? '#1F2937' : '#E5E7EB'
  const titleColor = dark ? '#F9FAFB' : '#111827'

  const chartOpts = (title) => ({
    responsive: true,
    plugins: {
      legend: { labels: { color: labelColor } },
      title: { display: true, text: title, color: titleColor, font: { size: 14 } },
    },
    scales: {
      x: { ticks: { color: labelColor }, grid: { color: gridColor } },
      y: { ticks: { color: labelColor }, grid: { color: gridColor } },
    },
  })

  const pieOpts = (title) => ({
    responsive: true,
    plugins: {
      legend: { labels: { color: labelColor } },
      title: { display: true, text: title, color: titleColor, font: { size: 14 } },
    },
  })

  if (loading) return <div className="flex items-center justify-center h-64"><p style={{ color: 'var(--text2)' }}>Loading...</p></div>
  if (!gifts.length) return (
    <div className="flex flex-col items-center justify-center h-64 space-y-2">
      <p className="text-4xl">📊</p>
      <p style={{ color: 'var(--text3)' }}>No data yet. Add some gifts first.</p>
    </div>
  )

  const fmt = (n) => `₹${n.toLocaleString('en-IN')}`

  // Pie: by relation
  const byRelation = gifts.reduce((acc, g) => {
    acc[g.relation || 'Other'] = (acc[g.relation || 'Other'] || 0) + g.amount
    return acc
  }, {})
  const pieData = {
    labels: Object.keys(byRelation),
    datasets: [{ data: Object.values(byRelation), backgroundColor: COLORS, borderWidth: 0 }],
  }

  // Bar: top 10
  const sorted = [...gifts].sort((a, b) => b.amount - a.amount).slice(0, 10)
  const barData = {
    labels: sorted.map(g => g.name),
    datasets: [{ label: 'Amount (₹)', data: sorted.map(g => g.amount), backgroundColor: '#7C3AED', borderRadius: 6 }],
  }

  // Bar: daily
  const byDate = gifts.reduce((acc, g) => {
    if (!g.date) return acc
    const d = g.date.split('T')[0]
    acc[d] = (acc[d] || 0) + g.amount
    return acc
  }, {})
  const sortedDates = Object.keys(byDate).sort()
  const dailyData = {
    labels: sortedDates.map(d => { const [y,m,day] = d.split('-'); return `${day}/${m}` }),
    datasets: [{ label: 'Daily Collection (₹)', data: sortedDates.map(d => byDate[d]), backgroundColor: '#EC4899', borderRadius: 6 }],
  }

  // Side-wise comparison
  const sides = ['Bride Side', 'Groom Side', 'Common']
  const sideAmounts = sides.map(s => gifts.filter(g => g.side === s).reduce((sum, g) => sum + g.amount, 0))
  const sideCounts  = sides.map(s => gifts.filter(g => g.side === s).length)
  const sideData = {
    labels: sides,
    datasets: [
      { label: 'Total Amount (₹)', data: sideAmounts, backgroundColor: ['#EC4899','#7C3AED','#10B981'], borderRadius: 6 },
    ],
  }
  const sideCountData = {
    labels: sides,
    datasets: [{ data: sideCounts, backgroundColor: ['#EC4899','#7C3AED','#10B981'], borderWidth: 0 }],
  }

  // Gift range breakdown
  const ranges = [
    { label: '₹0–1K',   min: 0,     max: 1000  },
    { label: '₹1K–5K',  min: 1000,  max: 5000  },
    { label: '₹5K–10K', min: 5000,  max: 10000 },
    { label: '₹10K–25K',min: 10000, max: 25000 },
    { label: '₹25K+',   min: 25000, max: Infinity },
  ]
  const rangeCounts = ranges.map(r => gifts.filter(g => g.amount >= r.min && g.amount < r.max).length)
  const rangeData = {
    labels: ranges.map(r => r.label),
    datasets: [{ data: rangeCounts, backgroundColor: COLORS.slice(0, 5), borderWidth: 0 }],
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">📊 Analytics</h2>
        <p className="text-sm mt-0.5" style={{ color: 'var(--text2)' }}>Visual breakdown of all gift data</p>
      </div>

      {/* Row 1: Relation pie + Top 10 bar */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card flex items-center justify-center">
          <div className="w-full max-w-xs">
            <Pie data={pieData} options={pieOpts('Gift Distribution by Relation')} />
          </div>
        </div>
        <div className="card">
          <Bar data={barData} options={chartOpts('Top 10 Contributors')} />
        </div>
      </div>

      {/* Row 2: Side-wise amount bar + Side guest count donut */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card">
          <Bar data={sideData} options={chartOpts('Side-wise Total Amount')} />
        </div>
        <div className="card flex items-center justify-center">
          <div className="w-full max-w-xs">
            <Doughnut data={sideCountData} options={pieOpts('Guests per Side')} />
          </div>
        </div>
      </div>

      {/* Row 3: Gift range donut + Daily bar */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card flex items-center justify-center">
          <div className="w-full max-w-xs">
            <Doughnut data={rangeData} options={pieOpts('Gift Range Breakdown')} />
          </div>
        </div>
        {sortedDates.length > 0 && (
          <div className="card">
            <Bar data={dailyData} options={chartOpts('Daily Collection')} />
          </div>
        )}
      </div>

      {/* Side summary cards */}
      <div className="grid grid-cols-3 gap-4">
        {sides.map((s, i) => (
          <div key={s} className="card text-center space-y-1">
            <p className="text-xs font-semibold" style={{ color: 'var(--text2)' }}>{s}</p>
            <p className="text-xl font-bold" style={{ color: ['#EC4899','#7C3AED','#10B981'][i] }}>{fmt(sideAmounts[i])}</p>
            <p className="text-xs" style={{ color: 'var(--text3)' }}>{sideCounts[i]} guests</p>
          </div>
        ))}
      </div>
    </div>
  )
}
