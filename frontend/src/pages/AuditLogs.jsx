import { useState, useEffect, useCallback } from 'react'
import { auditApi } from '../services/api'
import Pagination from '../components/UI/Pagination'
import { ClipboardList, RefreshCw, Plus, Edit2, Trash2 } from 'lucide-react'
import clsx from 'clsx'

const ACTION_META = {
  CREATE: { label: 'Create', cls: 'text-zorvyn-green bg-zorvyn-green/10 border-zorvyn-green/20', Icon: Plus },
  UPDATE: { label: 'Update', cls: 'text-zorvyn-blue bg-zorvyn-blue/10 border-zorvyn-blue/20', Icon: Edit2 },
  DELETE: { label: 'Delete', cls: 'text-zorvyn-red bg-zorvyn-red/10 border-zorvyn-red/20', Icon: Trash2 },
}

export default function AuditLogs() {
  const [logs, setLogs] = useState([])
  const [page, setPage] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [expanded, setExpanded] = useState(null)

  const fetchLogs = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const res = await auditApi.getAll({ page, size: 20, sort: 'timestamp,desc' })
      setLogs(res.data.content || [])
      setTotalPages(res.data.totalPages || 0)
      setTotal(res.data.totalElements || 0)
    } catch (err) {
      setError('Failed to load audit logs.')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [page])

  useEffect(() => { fetchLogs() }, [fetchLogs])

  const formatTimestamp = (ts) => {
    if (!ts) return '—'
    const d = new Date(ts)
    return `${d.toLocaleDateString()} ${d.toLocaleTimeString()}`
  }

  const tryParseJson = (str) => {
    if (!str) return null
    try {
      return JSON.stringify(JSON.parse(str), null, 2)
    } catch {
      return str
    }
  }

  return (
    <div className="p-6 space-y-5 animate-fade-in">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Audit Logs</h1>
          <p className="text-zorvyn-muted text-sm mt-1">{total} events recorded</p>
        </div>
        <button onClick={fetchLogs} className="btn-secondary flex items-center gap-2 text-sm">
          <RefreshCw className="w-4 h-4" />
          Refresh
        </button>
      </div>

      {error && (
        <div className="px-4 py-3 rounded-lg bg-zorvyn-red/10 border border-zorvyn-red/20 text-zorvyn-red text-sm">
          {error}
        </div>
      )}

      <div className="glass-card overflow-hidden">
        <div className="px-5 py-3.5 border-b border-zorvyn-border/60 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ClipboardList className="w-4 h-4 text-zorvyn-muted" />
            <span className="text-sm font-medium text-white">Activity Trail</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-zorvyn-muted">
            <div className="relative">
              <div className="w-1.5 h-1.5 rounded-full bg-zorvyn-green" />
              <div className="absolute inset-0 w-1.5 h-1.5 rounded-full bg-zorvyn-green animate-ping opacity-60" />
            </div>
            Live Audit Trail
          </div>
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
                  <th>Timestamp</th>
                  <th>User</th>
                  <th>Action</th>
                  <th>Entity</th>
                  <th>Entity ID</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {logs.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center text-zorvyn-muted py-12">
                      <ClipboardList className="w-8 h-8 mx-auto mb-2 opacity-30" />
                      No audit events yet
                    </td>
                  </tr>
                ) : (
                  logs.map((log) => {
                    const am = ACTION_META[log.action] || { label: log.action, cls: 'text-zorvyn-muted', Icon: ClipboardList }
                    const isExpanded = expanded === log.id
                    return (
                      <>
                        <tr key={log.id} className="cursor-pointer" onClick={() => setExpanded(isExpanded ? null : log.id)}>
                          <td className="text-zorvyn-muted font-mono text-xs">{log.id}</td>
                          <td className="text-zorvyn-muted font-mono text-xs whitespace-nowrap">
                            {formatTimestamp(log.timestamp)}
                          </td>
                          <td>
                            <div className="flex items-center gap-2">
                              <div className="w-6 h-6 rounded-md bg-zorvyn-blue/20 flex items-center justify-center text-xs text-zorvyn-blue font-bold">
                                {(log.username || '?')[0].toUpperCase()}
                              </div>
                              <span className="text-sm">{log.username}</span>
                            </div>
                          </td>
                          <td>
                            <span className={clsx('inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-semibold border', am.cls)}>
                              <am.Icon className="w-3 h-3" />
                              {am.label}
                            </span>
                          </td>
                          <td className="text-zorvyn-muted text-sm">{log.entityType}</td>
                          <td className="text-zorvyn-muted font-mono text-xs">{log.entityId}</td>
                          <td className="text-zorvyn-muted text-xs">
                            {(log.newValue || log.oldValue)
                              ? <span className="text-zorvyn-blue hover:underline cursor-pointer">View →</span>
                              : '—'
                            }
                          </td>
                        </tr>
                        {isExpanded && (log.oldValue || log.newValue) && (
                          <tr key={`${log.id}-detail`} className="bg-zorvyn-surface/50">
                            <td colSpan={7} className="px-6 py-4">
                              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                                {log.oldValue && (
                                  <div>
                                    <p className="text-xs font-medium text-zorvyn-muted uppercase tracking-wider mb-2">Before</p>
                                    <pre className="text-xs text-zorvyn-text bg-zorvyn-bg rounded-lg p-3 border border-zorvyn-border/60 overflow-auto max-h-40 font-mono">
                                      {tryParseJson(log.oldValue)}
                                    </pre>
                                  </div>
                                )}
                                {log.newValue && (
                                  <div>
                                    <p className="text-xs font-medium text-zorvyn-muted uppercase tracking-wider mb-2">After</p>
                                    <pre className="text-xs text-zorvyn-text bg-zorvyn-bg rounded-lg p-3 border border-zorvyn-border/60 overflow-auto max-h-40 font-mono">
                                      {tryParseJson(log.newValue)}
                                    </pre>
                                  </div>
                                )}
                              </div>
                            </td>
                          </tr>
                        )}
                      </>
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
    </div>
  )
}
