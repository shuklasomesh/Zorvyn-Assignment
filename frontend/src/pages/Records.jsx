import { useState, useEffect, useCallback } from 'react'
import { recordsApi } from '../services/api'
import { useAuth } from '../context/AuthContext'
import Modal from '../components/UI/Modal'
import Pagination from '../components/UI/Pagination'
import {
  Plus, Search, Filter, Edit2, Trash2,
  ArrowUpRight, ArrowDownRight, RefreshCw, FileText
} from 'lucide-react'
import clsx from 'clsx'

const CATEGORIES_INCOME = ['Salary', 'Freelance', 'Investment Returns', 'Consulting', 'Product Sales', 'Dividends', 'Rental Income', 'Other']
const CATEGORIES_EXPENSE = ['Office Rent', 'Software Licenses', 'Marketing', 'Travel', 'Utilities', 'Payroll', 'Equipment', 'Insurance', 'Legal', 'Cloud Services', 'Other']

function formatCurrency(val) {
  const num = parseFloat(val) || 0
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(num)
}

const emptyForm = {
  amount: '',
  type: 'INCOME',
  category: '',
  description: '',
  recordDate: new Date().toISOString().split('T')[0],
}

export default function Records() {
  const { isAdmin } = useAuth()
  const [records, setRecords] = useState([])
  const [page, setPage] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)

  // Filters
  const [filter, setFilter] = useState({ type: '', category: '', startDate: '', endDate: '' })
  const [search, setSearch] = useState('')

  // Modal state
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  // Delete confirm
  const [deleteId, setDeleteId] = useState(null)
  const [deleteModalOpen, setDeleteModalOpen] = useState(false)

  const fetchRecords = useCallback(async () => {
    setLoading(true)
    try {
      const params = { page, size: 10, sort: 'recordDate,desc' }
      if (filter.type) params.type = filter.type
      if (filter.category) params.category = filter.category
      if (filter.startDate) params.startDate = filter.startDate
      if (filter.endDate) params.endDate = filter.endDate
      const res = await recordsApi.getAll(params)
      setRecords(res.data.content || [])
      setTotalPages(res.data.totalPages || 0)
      setTotal(res.data.totalElements || 0)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [page, filter])

  useEffect(() => { fetchRecords() }, [fetchRecords])

  const openCreate = () => {
    setEditingId(null)
    setForm(emptyForm)
    setFormError('')
    setModalOpen(true)
  }

  const openEdit = (record) => {
    setEditingId(record.id)
    setForm({
      amount: record.amount,
      type: record.type,
      category: record.category,
      description: record.description || '',
      recordDate: record.recordDate,
    })
    setFormError('')
    setModalOpen(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormError('')
    setSubmitting(true)
    try {
      const payload = {
        amount: parseFloat(form.amount),
        type: form.type,
        category: form.category,
        description: form.description || null,
        recordDate: form.recordDate,
      }
      if (editingId) {
        await recordsApi.update(editingId, payload)
      } else {
        await recordsApi.create(payload)
      }
      setModalOpen(false)
      fetchRecords()
    } catch (err) {
      const msg = err.response?.data?.message ||
        Object.values(err.response?.data?.errors || {}).join(', ') ||
        'Failed to save record'
      setFormError(msg)
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteId) return
    try {
      await recordsApi.delete(deleteId)
      setDeleteModalOpen(false)
      setDeleteId(null)
      fetchRecords()
    } catch (err) {
      console.error(err)
    }
  }

  const categories = form.type === 'INCOME' ? CATEGORIES_INCOME : CATEGORIES_EXPENSE

  const filtered = records.filter((r) =>
    !search || r.category.toLowerCase().includes(search.toLowerCase()) ||
    (r.description || '').toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="p-6 space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Financial Records</h1>
          <p className="text-zorvyn-muted text-sm mt-1">{total} records total</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={fetchRecords} className="btn-secondary flex items-center gap-2 text-sm">
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
          {isAdmin && (
            <button onClick={openCreate} className="btn-primary flex items-center gap-2 text-sm">
              <Plus className="w-4 h-4" />
              New Record
            </button>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="glass-card p-4">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          <div className="relative md:col-span-2">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zorvyn-muted" />
            <input
              type="text"
              placeholder="Search category or description..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-field pl-9"
            />
          </div>
          <select
            value={filter.type}
            onChange={(e) => { setFilter({ ...filter, type: e.target.value }); setPage(0) }}
            className="input-field"
          >
            <option value="">All Types</option>
            <option value="INCOME">Income</option>
            <option value="EXPENSE">Expense</option>
          </select>
          <input
            type="date"
            value={filter.startDate}
            onChange={(e) => { setFilter({ ...filter, startDate: e.target.value }); setPage(0) }}
            className="input-field"
            placeholder="Start date"
          />
          <input
            type="date"
            value={filter.endDate}
            onChange={(e) => { setFilter({ ...filter, endDate: e.target.value }); setPage(0) }}
            className="input-field"
            placeholder="End date"
          />
        </div>
      </div>

      {/* Table */}
      <div className="glass-card overflow-hidden">
        <div className="px-5 py-3.5 border-b border-zorvyn-border/60 flex items-center gap-2">
          <FileText className="w-4 h-4 text-zorvyn-muted" />
          <span className="text-sm font-medium text-white">Transactions</span>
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
                  <th>Date</th>
                  <th>Category</th>
                  <th>Description</th>
                  <th>Type</th>
                  <th>Created By</th>
                  <th className="text-right">Amount</th>
                  {isAdmin && <th className="text-right">Actions</th>}
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={isAdmin ? 8 : 7} className="text-center text-zorvyn-muted py-12">
                      <FileText className="w-8 h-8 mx-auto mb-2 opacity-30" />
                      No records found
                    </td>
                  </tr>
                ) : (
                  filtered.map((r) => (
                    <tr key={r.id}>
                      <td className="text-zorvyn-muted font-mono text-xs">{r.id}</td>
                      <td className="text-zorvyn-muted font-mono text-xs whitespace-nowrap">{r.recordDate}</td>
                      <td className="font-medium">{r.category}</td>
                      <td className="text-zorvyn-muted max-w-[180px] truncate text-sm">{r.description || '—'}</td>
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
                      <td className="text-zorvyn-muted text-sm">{r.createdByUsername}</td>
                      <td className={clsx(
                        'text-right font-semibold font-mono',
                        r.type === 'INCOME' ? 'text-zorvyn-green' : 'text-zorvyn-red'
                      )}>
                        {r.type === 'INCOME' ? '+' : '-'}{formatCurrency(r.amount)}
                      </td>
                      {isAdmin && (
                        <td className="text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => openEdit(r)}
                              className="p-1.5 text-zorvyn-muted hover:text-zorvyn-blue hover:bg-zorvyn-blue/10 rounded-lg transition-all"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => { setDeleteId(r.id); setDeleteModalOpen(true) }}
                              className="p-1.5 text-zorvyn-muted hover:text-zorvyn-red hover:bg-zorvyn-red/10 rounded-lg transition-all"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        <div className="px-5 py-3 border-t border-zorvyn-border/40">
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </div>
      </div>

      {/* Create / Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Financial Record' : 'New Financial Record'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <div className="px-3 py-2.5 rounded-lg bg-zorvyn-red/10 border border-zorvyn-red/20 text-zorvyn-red text-sm">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-zorvyn-muted uppercase tracking-wider mb-1.5">Amount *</label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                className="input-field"
                placeholder="0.00"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zorvyn-muted uppercase tracking-wider mb-1.5">Type *</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value, category: '' })}
                className="input-field"
                required
              >
                <option value="INCOME">Income</option>
                <option value="EXPENSE">Expense</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-zorvyn-muted uppercase tracking-wider mb-1.5">Category *</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="input-field"
                required
              >
                <option value="">Select category</option>
                {categories.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-zorvyn-muted uppercase tracking-wider mb-1.5">Date *</label>
              <input
                type="date"
                value={form.recordDate}
                onChange={(e) => setForm({ ...form, recordDate: e.target.value })}
                className="input-field"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-zorvyn-muted uppercase tracking-wider mb-1.5">Description</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="input-field resize-none"
              rows={3}
              placeholder="Optional notes or description..."
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-zorvyn-border/40">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary text-sm">
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="btn-primary text-sm flex items-center gap-2">
              {submitting ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <Plus className="w-4 h-4" />
              )}
              {editingId ? 'Update Record' : 'Create Record'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirm Modal */}
      <Modal open={deleteModalOpen} onClose={() => setDeleteModalOpen(false)} title="Confirm Delete">
        <p className="text-zorvyn-muted text-sm mb-5">
          Are you sure you want to delete record <span className="text-white font-medium">#{deleteId}</span>? This action performs a soft delete and the record will no longer appear in listings.
        </p>
        <div className="flex items-center justify-end gap-3">
          <button onClick={() => setDeleteModalOpen(false)} className="btn-secondary text-sm">Cancel</button>
          <button onClick={handleDelete} className="btn-danger text-sm flex items-center gap-2">
            <Trash2 className="w-4 h-4" /> Delete Record
          </button>
        </div>
      </Modal>
    </div>
  )
}
