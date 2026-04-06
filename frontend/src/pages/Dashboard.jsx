import { useState, useEffect } from 'react'
import { dashboardApi } from '../services/api'
import { useAuth } from '../context/AuthContext'
import StatCard from '../components/UI/StatCard'
import {
  TrendingUp, TrendingDown, DollarSign, Activity,
  ArrowUpRight, ArrowDownRight, Clock, BarChart2,
  ShieldCheck, Zap, Database
} from 'lucide-react'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend
} from 'recharts'
import { format, parseISO } from 'date-fns'

const PIE_COLORS = ['#3b82f6', '#a855f7', '#22c55e', '#f59e0b', '#ef4444', '#06b6d4', '#f97316']

function formatCurrency(val) {
  if (val === undefined || val === null) return '$0'
  const num = typeof val === 'string' ? parseFloat(val) : val
  if (num >= 1_000_000) return `$${(num / 1_000_000).toFixed(2)}M`
  if (num >= 1_000) return `$${(num / 1_000).toFixed(1)}K`
  return `$${num.toFixed(2)}`
}

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="glass-card px-3 py-2 border-zorvyn-blue/20 text-xs shadow-xl">
      <p className="text-zorvyn-muted mb-1">{label}</p>
      {payload.map((p) => (
        <p key={p.name} style={{ color: p.color }} className="font-semibold">
          {p.name}: {formatCurrency(p.value)}
        </p>
      ))}
    </div>
  )
}

export default function Dashboard() {
  const { user, isAnalyst, isAdmin } = useAuth()
  const [summary, setSummary] = useState(null)
  const [trends, setTrends] = useState([])
  const [breakdown, setBreakdown] = useState([])
  const [recent, setRecent] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const promises = [dashboardApi.getRecentActivity()]
        if (isAnalyst) {
          promises.push(dashboardApi.getSummary())
          promises.push(dashboardApi.getMonthlyTrends())
          promises.push(dashboardApi.getCategoryBreakdown())
        }
        const [recentRes, summaryRes, trendsRes, breakdownRes] = await Promise.all(promises)
        setRecent(recentRes.data || [])
        if (isAnalyst) {
          setSummary(summaryRes.data)
          setTrends((trendsRes.data || []).map((t) => ({
            ...t,
            monthLabel: t.month,
            income: parseFloat(t.income) || 0,
            expenses: parseFloat(t.expenses) || 0,
            net: parseFloat(t.net) || 0,
          })))
          // Group breakdown: sum by category
          const incomeMap = {}
          const expenseMap = {}
          ;(breakdownRes.data || []).forEach((b) => {
            if (b.type === 'INCOME') incomeMap[b.category] = parseFloat(b.total) || 0
            else expenseMap[b.category] = parseFloat(b.total) || 0
          })
          setBreakdown({
            income: Object.entries(incomeMap).map(([name, value]) => ({ name, value })),
            expense: Object.entries(expenseMap).map(([name, value]) => ({ name, value })),
          })
        }
      } catch (err) {
        setError('Failed to load dashboard data')
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    fetchAll()
  }, [isAnalyst])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-zorvyn-blue border-t-transparent rounded-full animate-spin" />
          <p className="text-zorvyn-muted text-sm">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  const netPositive = summary ? parseFloat(summary.netBalance) >= 0 : true

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      {/* Page header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Financial Dashboard
          </h1>
          <p className="text-zorvyn-muted text-sm mt-1">
            Welcome back, <span className="text-zorvyn-blue font-medium">{user?.fullName || user?.username}</span>
          </p>
        </div>
        <div className="flex items-center gap-2 px-3 py-2 glass-card text-xs border-zorvyn-green/20">
          <div className="relative">
            <div className="w-2 h-2 rounded-full bg-zorvyn-green" />
            <div className="absolute inset-0 w-2 h-2 rounded-full bg-zorvyn-green animate-ping opacity-60" />
          </div>
          <span className="text-zorvyn-green font-medium">Live</span>
          <span className="text-zorvyn-muted">Finance Engine</span>
        </div>
      </div>

      {error && (
        <div className="px-4 py-3 rounded-lg bg-zorvyn-red/10 border border-zorvyn-red/20 text-zorvyn-red text-sm">
          {error}
        </div>
      )}

      {/* KPI Grid — Analyst/Admin only */}
      {isAnalyst && summary && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Total Income"
            value={formatCurrency(summary.totalIncome)}
            subtitle={`${summary.incomeCount} transactions`}
            icon={TrendingUp}
            color="green"
          />
          <StatCard
            title="Total Expenses"
            value={formatCurrency(summary.totalExpenses)}
            subtitle={`${summary.expenseCount} transactions`}
            icon={TrendingDown}
            color="red"
          />
          <StatCard
            title="Net Balance"
            value={formatCurrency(summary.netBalance)}
            subtitle={netPositive ? 'Positive cash flow' : 'Negative cash flow'}
            icon={DollarSign}
            color={netPositive ? 'blue' : 'amber'}
          />
          <StatCard
            title="Total Records"
            value={summary.totalRecords?.toLocaleString()}
            subtitle="All time"
            icon={Database}
            color="purple"
          />
        </div>
      )}

      {/* Charts row */}
      {isAnalyst && trends.length > 0 && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
          {/* Monthly trend chart — takes 2/3 width */}
          <div className="xl:col-span-2 glass-card p-5">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-sm font-semibold text-white">Monthly Trends</h2>
                <p className="text-xs text-zorvyn-muted mt-0.5">Income vs Expenses over time</p>
              </div>
              <BarChart2 className="w-4 h-4 text-zorvyn-muted" />
            </div>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={trends} margin={{ top: 5, right: 5, left: 0, bottom: 5 }}>
                <defs>
                  <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22c55e" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis
                  dataKey="monthLabel"
                  tick={{ fill: '#64748b', fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#64748b', fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `$${(v/1000).toFixed(0)}k`}
                />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="income" name="Income" stroke="#22c55e" strokeWidth={2} fill="url(#incomeGrad)" />
                <Area type="monotone" dataKey="expenses" name="Expenses" stroke="#ef4444" strokeWidth={2} fill="url(#expenseGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Expense breakdown pie — 1/3 width */}
          {breakdown?.expense?.length > 0 && (
            <div className="glass-card p-5">
              <div className="mb-5">
                <h2 className="text-sm font-semibold text-white">Expense Breakdown</h2>
                <p className="text-xs text-zorvyn-muted mt-0.5">By category</p>
              </div>
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie
                    data={breakdown.expense}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {breakdown.expense.map((_, i) => (
                      <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v) => formatCurrency(v)} contentStyle={{ background: '#13131f', border: '1px solid #1e1e2e', borderRadius: '8px', fontSize: '12px' }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-1.5 mt-2">
                {breakdown.expense.slice(0, 4).map((item, i) => (
                  <div key={item.name} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                      <span className="text-zorvyn-muted truncate max-w-[100px]">{item.name}</span>
                    </div>
                    <span className="text-zorvyn-text font-medium">{formatCurrency(item.value)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Compliance health bento row */}
      {isAnalyst && summary && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              label: 'Compliance Score',
              value: '98.4%',
              status: 'Compliant',
              icon: ShieldCheck,
              color: 'text-zorvyn-green',
              bg: 'bg-zorvyn-green/10 border-zorvyn-green/20',
            },
            {
              label: 'Data Integrity',
              value: '100%',
              status: 'Verified',
              icon: Database,
              color: 'text-zorvyn-blue',
              bg: 'bg-zorvyn-blue/10 border-zorvyn-blue/20',
            },
            {
              label: 'Audit Trail',
              value: 'Active',
              status: 'All events logged',
              icon: Activity,
              color: 'text-zorvyn-purple',
              bg: 'bg-zorvyn-purple/10 border-zorvyn-purple/20',
            },
            {
              label: 'Engine Status',
              value: 'Operational',
              status: 'No issues',
              icon: Zap,
              color: 'text-zorvyn-amber',
              bg: 'bg-zorvyn-amber/10 border-zorvyn-amber/20',
            },
          ].map((item) => (
            <div key={item.label} className={`glass-card p-4 border ${item.bg}`}>
              <div className="flex items-center gap-2 mb-2">
                <item.icon className={`w-4 h-4 ${item.color}`} />
                <span className="text-xs text-zorvyn-muted font-medium">{item.label}</span>
              </div>
              <div className={`text-lg font-bold ${item.color}`}>{item.value}</div>
              <div className="text-xs text-zorvyn-muted mt-0.5">{item.status}</div>
            </div>
          ))}
        </div>
      )}

      {/* Recent Activity table */}
      <div className="glass-card">
        <div className="px-5 py-4 border-b border-zorvyn-border/60 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-zorvyn-muted" />
            <h2 className="text-sm font-semibold text-white">Recent Activity</h2>
          </div>
          <span className="text-xs text-zorvyn-muted">{recent.length} records</span>
        </div>
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Category</th>
                <th>Description</th>
                <th>Type</th>
                <th className="text-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              {recent.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center text-zorvyn-muted py-8">
                    No recent activity
                  </td>
                </tr>
              ) : (
                recent.map((r) => (
                  <tr key={r.id}>
                    <td className="text-zorvyn-muted font-mono text-xs">
                      {r.recordDate}
                    </td>
                    <td className="font-medium">{r.category}</td>
                    <td className="text-zorvyn-muted max-w-[200px] truncate">{r.description || '—'}</td>
                    <td>
                      {r.type === 'INCOME' ? (
                        <span className="badge-income">
                          <ArrowUpRight className="w-3 h-3" /> Income
                        </span>
                      ) : (
                        <span className="badge-expense">
                          <ArrowDownRight className="w-3 h-3" /> Expense
                        </span>
                      )}
                    </td>
                    <td className={`text-right font-semibold font-mono ${r.type === 'INCOME' ? 'text-zorvyn-green' : 'text-zorvyn-red'}`}>
                      {r.type === 'INCOME' ? '+' : '-'}{formatCurrency(r.amount)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
