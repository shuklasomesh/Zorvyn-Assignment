import { useState, useEffect, useCallback } from 'react'
import { usersApi } from '../services/api'
import Modal from '../components/UI/Modal'
import Pagination from '../components/UI/Pagination'
import { Users as UsersIcon, UserCheck, UserX, Shield, Search, RefreshCw } from 'lucide-react'
import clsx from 'clsx'

const ROLES = ['ROLE_ADMIN', 'ROLE_ANALYST', 'ROLE_VIEWER']

const roleMeta = {
  ROLE_ADMIN: { label: 'Admin', cls: 'badge-admin' },
  ROLE_ANALYST: { label: 'Analyst', cls: 'badge-analyst' },
  ROLE_VIEWER: { label: 'Viewer', cls: 'badge-viewer' },
}

export default function Users() {
  const [users, setUsers] = useState([])
  const [page, setPage] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  // Role modal
  const [roleModalOpen, setRoleModalOpen] = useState(false)
  const [selectedUser, setSelectedUser] = useState(null)
  const [newRole, setNewRole] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const fetchUsers = useCallback(async () => {
    setLoading(true)
    try {
      const res = await usersApi.getAll({ page, size: 15, sort: 'createdAt,desc' })
      setUsers(res.data.content || [])
      setTotalPages(res.data.totalPages || 0)
      setTotal(res.data.totalElements || 0)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [page])

  useEffect(() => { fetchUsers() }, [fetchUsers])

  const handleToggleStatus = async (user) => {
    try {
      await usersApi.updateStatus(user.id, !user.active)
      fetchUsers()
    } catch (err) {
      console.error(err)
    }
  }

  const openRoleModal = (user) => {
    setSelectedUser(user)
    setNewRole(user.role)
    setRoleModalOpen(true)
  }

  const handleRoleUpdate = async () => {
    if (!selectedUser || newRole === selectedUser.role) return
    setSubmitting(true)
    try {
      await usersApi.updateRole(selectedUser.id, newRole)
      setRoleModalOpen(false)
      fetchUsers()
    } catch (err) {
      console.error(err)
    } finally {
      setSubmitting(false)
    }
  }

  const filtered = users.filter((u) =>
    !search ||
    u.username.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase()) ||
    (u.fullName || '').toLowerCase().includes(search.toLowerCase())
  )

  const stats = {
    total,
    active: users.filter((u) => u.active).length,
    admins: users.filter((u) => u.role === 'ROLE_ADMIN').length,
    analysts: users.filter((u) => u.role === 'ROLE_ANALYST').length,
  }

  return (
    <div className="p-6 space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">User Management</h1>
          <p className="text-zorvyn-muted text-sm mt-1">{total} registered users</p>
        </div>
        <button onClick={fetchUsers} className="btn-secondary flex items-center gap-2 text-sm">
          <RefreshCw className="w-4 h-4" />
          Refresh
        </button>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Users', value: stats.total, icon: UsersIcon, color: 'text-zorvyn-blue bg-zorvyn-blue/10 border-zorvyn-blue/20' },
          { label: 'Active', value: stats.active, icon: UserCheck, color: 'text-zorvyn-green bg-zorvyn-green/10 border-zorvyn-green/20' },
          { label: 'Admins', value: stats.admins, icon: Shield, color: 'text-zorvyn-purple bg-zorvyn-purple/10 border-zorvyn-purple/20' },
          { label: 'Analysts', value: stats.analysts, icon: UsersIcon, color: 'text-zorvyn-amber bg-zorvyn-amber/10 border-zorvyn-amber/20' },
        ].map((s) => (
          <div key={s.label} className={clsx('glass-card p-4 border flex items-center gap-3', s.color.split(' ').slice(1).join(' '))}>
            <div className={clsx('w-10 h-10 rounded-xl border flex items-center justify-center flex-shrink-0', s.color)}>
              <s.icon className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xl font-bold text-white">{s.value}</div>
              <div className="text-xs text-zorvyn-muted">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Search */}
      <div className="glass-card p-4">
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zorvyn-muted" />
          <input
            type="text"
            placeholder="Search users..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field pl-9"
          />
        </div>
      </div>

      {/* Table */}
      <div className="glass-card overflow-hidden">
        <div className="px-5 py-3.5 border-b border-zorvyn-border/60 flex items-center gap-2">
          <UsersIcon className="w-4 h-4 text-zorvyn-muted" />
          <span className="text-sm font-medium text-white">All Users</span>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="w-7 h-7 border-2 border-zorvyn-blue border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>User</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center text-zorvyn-muted py-12">
                      No users found
                    </td>
                  </tr>
                ) : (
                  filtered.map((u) => {
                    const rm = roleMeta[u.role] || { label: u.role, cls: 'badge-viewer' }
                    return (
                      <tr key={u.id}>
                        <td className="text-zorvyn-muted font-mono text-xs">{u.id}</td>
                        <td>
                          <div className="flex items-center gap-2.5">
                            <div className="w-7 h-7 rounded-lg bg-zorvyn-blue/20 border border-zorvyn-blue/20 flex items-center justify-center flex-shrink-0">
                              <span className="text-zorvyn-blue text-xs font-bold">
                                {u.username[0].toUpperCase()}
                              </span>
                            </div>
                            <div>
                              <div className="text-sm font-medium text-white">{u.username}</div>
                              <div className="text-xs text-zorvyn-muted">{u.fullName}</div>
                            </div>
                          </div>
                        </td>
                        <td className="text-zorvyn-muted text-sm">{u.email}</td>
                        <td><span className={rm.cls}>{rm.label}</span></td>
                        <td>
                          {u.active ? (
                            <span className="inline-flex items-center gap-1.5 text-xs text-zorvyn-green">
                              <div className="w-1.5 h-1.5 rounded-full bg-zorvyn-green" />
                              Active
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 text-xs text-zorvyn-muted">
                              <div className="w-1.5 h-1.5 rounded-full bg-zorvyn-muted" />
                              Inactive
                            </span>
                          )}
                        </td>
                        <td className="text-zorvyn-muted text-xs font-mono">
                          {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '—'}
                        </td>
                        <td className="text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => openRoleModal(u)}
                              className="px-2.5 py-1 text-xs rounded-lg border border-zorvyn-border text-zorvyn-muted hover:text-zorvyn-blue hover:border-zorvyn-blue/40 transition-all"
                            >
                              <Shield className="w-3 h-3 inline mr-1" />
                              Role
                            </button>
                            <button
                              onClick={() => handleToggleStatus(u)}
                              className={clsx(
                                'px-2.5 py-1 text-xs rounded-lg border transition-all',
                                u.active
                                  ? 'border-zorvyn-red/20 text-zorvyn-red hover:bg-zorvyn-red/10'
                                  : 'border-zorvyn-green/20 text-zorvyn-green hover:bg-zorvyn-green/10'
                              )}
                            >
                              {u.active ? (
                                <><UserX className="w-3 h-3 inline mr-1" />Deactivate</>
                              ) : (
                                <><UserCheck className="w-3 h-3 inline mr-1" />Activate</>
                              )}
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        )}

        <div className="px-5 py-3 border-t border-zorvyn-border/40">
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </div>
      </div>

      {/* Role Update Modal */}
      <Modal open={roleModalOpen} onClose={() => setRoleModalOpen(false)} title="Update User Role">
        {selectedUser && (
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-3 rounded-lg bg-zorvyn-surface border border-zorvyn-border/60">
              <div className="w-9 h-9 rounded-xl bg-zorvyn-blue/20 border border-zorvyn-blue/20 flex items-center justify-center">
                <span className="text-zorvyn-blue font-bold">{selectedUser.username[0].toUpperCase()}</span>
              </div>
              <div>
                <div className="text-white font-medium">{selectedUser.username}</div>
                <div className="text-xs text-zorvyn-muted">{selectedUser.email}</div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-zorvyn-muted uppercase tracking-wider mb-2">
                Assign Role
              </label>
              <div className="space-y-2">
                {ROLES.map((role) => {
                  const rm = roleMeta[role]
                  return (
                    <label
                      key={role}
                      className={clsx(
                        'flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all',
                        newRole === role
                          ? 'border-zorvyn-blue/40 bg-zorvyn-blue/5'
                          : 'border-zorvyn-border/60 hover:border-zorvyn-border'
                      )}
                    >
                      <input
                        type="radio"
                        value={role}
                        checked={newRole === role}
                        onChange={() => setNewRole(role)}
                        className="accent-zorvyn-blue"
                      />
                      <span className={rm.cls}>{rm.label}</span>
                      <span className="text-xs text-zorvyn-muted ml-auto">
                        {role === 'ROLE_ADMIN' ? 'Full access' : role === 'ROLE_ANALYST' ? 'View + Analytics' : 'Read only'}
                      </span>
                    </label>
                  )
                })}
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-zorvyn-border/40">
              <button onClick={() => setRoleModalOpen(false)} className="btn-secondary text-sm">Cancel</button>
              <button
                onClick={handleRoleUpdate}
                disabled={submitting || newRole === selectedUser.role}
                className="btn-primary text-sm flex items-center gap-2 disabled:opacity-50"
              >
                {submitting ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Shield className="w-4 h-4" />}
                Update Role
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
