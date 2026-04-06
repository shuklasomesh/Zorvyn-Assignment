import { useState, useEffect } from 'react'
import { dashboardApi } from '../services/api'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, Legend, AreaChart, Area
} from 'recharts'
import { BarChart2, PieChart as PieIcon, TrendingUp, RefreshCw } from 'lucide-react'

const PIE_COLORS = ['#3b82f6', '#a855f7', '#22c55e', '#f59e0b', '#ef4444', '#06b6d4', '#f97316', '#84cc16']

function formatCurrency(val) {
  const num = parseFloat(val) || 0
  if (num >= 1_000_000) return `$${(num / 1_000_000).toFixed(2)}M`
  if (num >= 1_000) return `$${(num / 1_000).toFixed(1)}K`
  return `$${num.toFixed(0)}`
}

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="glass-card px-3 py-2 border-zorvyn-blue/20 text-xs shadow-xl">
      <p className="text-zorvyn-muted mb-1 font-medium">{label}</p>
      {payload.map((p) => (
        <p key={p.name} style={{ color: p.color }} className="font-semibold">
          {p.name}: {formatCurrency(p.value)}
        </p>
      ))}
    </div>
  )
}

export default function Analytics() {
  const [trends, setTrends] = useState([])
  const [breakdown, setBreakdown] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchData = async () => {
    setLoading(true)
    setError('')
    try {
      const [trendsRes, breakdownRes] = await Promise.all([
        dashboardApi.getMonthlyTrends(),
        dashboardApi.getCategoryBreakdown(),
      ])

      setTrends((trendsRes.data || []).map((t) => ({
        month: t.month,
        income: parseFloat(t.income) || 0,
        expenses: parseFloat(t.expenses) || 0,
        net: parseFloat(t.net) || 0,
      })))

      const incomeMap = {}
      const expenseMap = {}
      ;(breakdownRes.data || []).forEach((b) => {
        if (b.type === 'INCOME') incomeMap[b.category] = (incomeMap[b.category] || 0) + (parseFloat(b.total) || 0)
        else expenseMap[b.category] = (expenseMap[b.category] || 0) + (parseFloat(b.total) || 0)
      })
      setBreakdown({
        income: Object.entries(incomeMap).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value),
        expense: Object.entries(expenseMap).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value),
      })
    } catch (err) {
      setError('Failed to load analytics data. You may not have sufficient permissions.')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchData() }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-zorvyn-blue border-t-transparent rounded-full animate-spin" />
          <p className="text-zorvyn-muted text-sm">Loading analytics...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="px-4 py-3 rounded-lg bg-zorvyn-red/10 border border-zorvyn-red/20 text-zorvyn-red text-sm">
          {error}
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Analytics</h1>
          <p className="text-zorvyn-muted text-sm mt-1">Financial insights and trends</p>
        </div>
        <button onClick={fetchData} className="btn-secondary flex items-center gap-2 text-sm">
          <RefreshCw className="w-4 h-4" />
          Refresh
        </button>
      </div>

      {/* Monthly income vs expenses bar chart */}
      <div className="glass-card p-5">
        <div className="flex items-center gap-2 mb-5">
          <BarChart2 className="w-4 h-4 text-zorvyn-blue" />
          <h2 className="text-sm font-semibold text-white">Monthly Income vs Expenses</h2>
        </div>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={trends} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
            <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={formatCurrency} />
            <Tooltip content={<CustomTooltip />} />
            <Legend wrapperStyle={{ fontSize: '12px', color: '#64748b' }} />
            <Bar dataKey="income" name="Income" fill="#22c55e" radius={[4, 4, 0, 0]} opacity={0.85} />
            <Bar dataKey="expenses" name="Expenses" fill="#ef4444" radius={[4, 4, 0, 0]} opacity={0.85} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Net balance trend */}
      <div className="glass-card p-5">
        <div className="flex items-center gap-2 mb-5">
          <TrendingUp className="w-4 h-4 text-zorvyn-blue" />
          <h2 className="text-sm font-semibold text-white">Net Balance Trend</h2>
        </div>
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={trends} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
            <defs>
              <linearGradient id="netGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
            <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={formatCurrency} />
            <Tooltip content={<CustomTooltip />} />
            <Area type="monotone" dataKey="net" name="Net Balance" stroke="#3b82f6" strokeWidth={2.5} fill="url(#netGrad)" dot={{ fill: '#3b82f6', r: 3 }} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Pie charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Income by category */}
        <div className="glass-card p-5">
          <div className="flex items-center gap-2 mb-4">
            <PieIcon className="w-4 h-4 text-zorvyn-green" />
            <h2 className="text-sm font-semibold text-white">Income by Category</h2>
          </div>
          <div className="flex items-center gap-4">
            <ResponsiveContainer width="50%" height={180}>
              <PieChart>
                <Pie data={breakdown.income || []} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={2} dataKey="value">
                  {(breakdown.income || []).map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => formatCurrency(v)} contentStyle={{ background: '#13131f', border: '1px solid #1e1e2e', borderRadius: '8px', fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex-1 space-y-2">
              {(breakdown.income || []).slice(0, 6).map((item, i) => (
                <div key={item.name} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                    <span className="text-zorvyn-muted truncate max-w-[90px]">{item.name}</span>
                  </div>
                  <span className="text-zorvyn-text font-semibold">{formatCurrency(item.value)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Expense by category */}
        <div className="glass-card p-5">
          <div className="flex items-center gap-2 mb-4">
            <PieIcon className="w-4 h-4 text-zorvyn-red" />
            <h2 className="text-sm font-semibold text-white">Expenses by Category</h2>
          </div>
          <div className="flex items-center gap-4">
            <ResponsiveContainer width="50%" height={180}>
              <PieChart>
                <Pie data={breakdown.expense || []} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={2} dataKey="value">
                  {(breakdown.expense || []).map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => formatCurrency(v)} contentStyle={{ background: '#13131f', border: '1px solid #1e1e2e', borderRadius: '8px', fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex-1 space-y-2">
              {(breakdown.expense || []).slice(0, 6).map((item, i) => (
                <div key={item.name} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                    <span className="text-zorvyn-muted truncate max-w-[90px]">{item.name}</span>
                  </div>
                  <span className="text-zorvyn-text font-semibold">{formatCurrency(item.value)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
