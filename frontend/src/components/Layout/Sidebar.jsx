import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import {
  LayoutDashboard,
  FileText,
  Users,
  BarChart3,
  ClipboardList,
  LogOut,
  ShieldCheck,
  ChevronRight,
  Info,
} from 'lucide-react'
import clsx from 'clsx'

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard', roles: ['all'] },
  { to: '/records', icon: FileText, label: 'Records', roles: ['all'] },
  { to: '/analytics', icon: BarChart3, label: 'Analytics', roles: ['analyst', 'admin'] },
  { to: '/users', icon: Users, label: 'Users', roles: ['admin'] },
  { to: '/audit-logs', icon: ClipboardList, label: 'Audit Logs', roles: ['admin'] },
  { to: '/about', icon: Info, label: 'About', roles: ['all'] },
]

function roleKey(role) {
  if (role === 'ROLE_ADMIN') return 'admin'
  if (role === 'ROLE_ANALYST') return 'analyst'
  return 'viewer'
}

function canAccess(item, userRole) {
  if (item.roles.includes('all')) return true
  const key = roleKey(userRole)
  if (key === 'admin') return true
  if (key === 'analyst') return item.roles.includes('analyst')
  return false
}

export default function Sidebar() {
  const { user, logout, isAdmin } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const roleLabel = {
    ROLE_ADMIN: 'Administrator',
    ROLE_ANALYST: 'Analyst',
    ROLE_VIEWER: 'Viewer',
  }[user?.role] || 'User'

  const roleBadgeClass = {
    ROLE_ADMIN: 'badge-admin',
    ROLE_ANALYST: 'badge-analyst',
    ROLE_VIEWER: 'badge-viewer',
  }[user?.role] || 'badge-viewer'

  return (
    <aside className="w-64 min-h-screen bg-zorvyn-surface border-r border-zorvyn-border flex flex-col flex-shrink-0">
      {/* Logo */}
      <div className="px-6 py-5 border-b border-zorvyn-border">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-zorvyn-blue/10 border border-zorvyn-blue/20 flex items-center justify-center flex-shrink-0">
            <ShieldCheck className="w-5 h-5 text-zorvyn-blue" />
          </div>
          <div>
            <div className="font-bold text-white text-lg leading-none">
              Zorvyn<span className="text-zorvyn-blue">.</span>
            </div>
            <div className="text-zorvyn-muted text-xs mt-0.5">Finance Platform</div>
          </div>
        </div>
      </div>

      {/* Status bar */}
      <div className="px-6 py-3 border-b border-zorvyn-border/50">
        <div className="flex items-center gap-2">
          <div className="relative flex-shrink-0">
            <div className="w-2 h-2 rounded-full bg-zorvyn-green" />
            <div className="absolute inset-0 w-2 h-2 rounded-full bg-zorvyn-green animate-ping opacity-60" />
          </div>
          <span className="text-zorvyn-muted text-xs">System Operational</span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        <div className="px-3 mb-3">
          <span className="text-zorvyn-muted text-xs font-medium uppercase tracking-wider">Navigation</span>
        </div>
        {navItems.map((item) => {
          if (!canAccess(item, user?.role)) return null
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                clsx(
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 group',
                  isActive
                    ? 'bg-zorvyn-blue/10 text-zorvyn-blue border border-zorvyn-blue/20'
                    : 'text-zorvyn-muted hover:text-zorvyn-text hover:bg-zorvyn-border/40'
                )
              }
            >
              {({ isActive }) => (
                <>
                  <item.icon className={clsx('w-4 h-4 flex-shrink-0', isActive ? 'text-zorvyn-blue' : '')} />
                  <span className="flex-1">{item.label}</span>
                  {isActive && <ChevronRight className="w-3 h-3 opacity-60" />}
                </>
              )}
            </NavLink>
          )
        })}
      </nav>

      {/* User info + logout */}
      <div className="px-4 py-4 border-t border-zorvyn-border">
        <div className="flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-zorvyn-border/30 transition-colors mb-2">
          <div className="w-8 h-8 rounded-lg bg-zorvyn-blue/20 border border-zorvyn-blue/20 flex items-center justify-center flex-shrink-0">
            <span className="text-zorvyn-blue text-xs font-bold">
              {user?.username?.[0]?.toUpperCase() || 'U'}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-white text-sm font-medium truncate">{user?.username}</div>
            <div className={clsx(roleBadgeClass, 'text-xs mt-0.5 w-fit px-1.5 py-0.5 rounded')}>
              {roleLabel}
            </div>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-zorvyn-muted hover:text-zorvyn-red hover:bg-zorvyn-red/10 transition-all duration-150"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>
    </aside>
  )
}
