import clsx from 'clsx'

export default function StatCard({ title, value, subtitle, icon: Icon, trend, color = 'blue', className }) {
  const colorMap = {
    blue: {
      icon: 'text-zorvyn-blue bg-zorvyn-blue/10 border-zorvyn-blue/20',
      glow: 'hover:shadow-zorvyn-blue/10',
    },
    green: {
      icon: 'text-zorvyn-green bg-zorvyn-green/10 border-zorvyn-green/20',
      glow: 'hover:shadow-zorvyn-green/10',
    },
    red: {
      icon: 'text-zorvyn-red bg-zorvyn-red/10 border-zorvyn-red/20',
      glow: 'hover:shadow-zorvyn-red/10',
    },
    purple: {
      icon: 'text-zorvyn-purple bg-zorvyn-purple/10 border-zorvyn-purple/20',
      glow: 'hover:shadow-zorvyn-purple/10',
    },
    amber: {
      icon: 'text-zorvyn-amber bg-zorvyn-amber/10 border-zorvyn-amber/20',
      glow: 'hover:shadow-zorvyn-amber/10',
    },
  }
  const c = colorMap[color] || colorMap.blue

  return (
    <div className={clsx('glass-card p-5 transition-all duration-200 hover:shadow-lg', c.glow, className)}>
      <div className="flex items-start justify-between mb-3">
        <div className={clsx('w-10 h-10 rounded-xl border flex items-center justify-center flex-shrink-0', c.icon)}>
          <Icon className="w-5 h-5" />
        </div>
        {trend !== undefined && (
          <span className={clsx(
            'text-xs font-semibold px-2 py-1 rounded-full',
            trend >= 0
              ? 'text-zorvyn-green bg-zorvyn-green/10'
              : 'text-zorvyn-red bg-zorvyn-red/10'
          )}>
            {trend >= 0 ? '+' : ''}{trend}%
          </span>
        )}
      </div>
      <div className="text-2xl font-bold text-white tracking-tight">{value}</div>
      <div className="text-sm font-medium text-zorvyn-text mt-0.5">{title}</div>
      {subtitle && <div className="text-xs text-zorvyn-muted mt-1">{subtitle}</div>}
    </div>
  )
}
