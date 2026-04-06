import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Eye, EyeOff, ShieldCheck, Zap, Lock, User } from 'lucide-react'

export default function Login() {
  const [form, setForm] = useState({ username: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from?.pathname || '/dashboard'

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(form)
      navigate(from, { replace: true })
    } catch (err) {
      const msg = err.response?.data?.message || 'Invalid credentials. Please try again.'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-zorvyn-bg dot-grid flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background glow effects */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-zorvyn-blue/8 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-purple-600/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="w-full max-w-md animate-fade-in">
        {/* Logo + header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-zorvyn-blue/10 border border-zorvyn-blue/20 mb-4">
            <ShieldCheck className="w-7 h-7 text-zorvyn-blue" />
          </div>
          <h1 className="text-3xl font-bold text-white tracking-tight">
            Zorvyn<span className="text-zorvyn-blue">.</span>
          </h1>
          <p className="text-zorvyn-muted text-sm mt-1">Finance & Compliance Platform</p>
        </div>

        {/* Card */}
        <div className="glass-card p-8 border-zorvyn-border/60">
          <div className="flex items-center gap-2 mb-6">
            <div className="live-pip" />
            <span className="text-zorvyn-muted text-xs font-medium uppercase tracking-wider">Secure Login</span>
          </div>

          {error && (
            <div className="mb-5 px-4 py-3 rounded-lg bg-zorvyn-red/10 border border-zorvyn-red/20 text-zorvyn-red text-sm flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-zorvyn-red flex-shrink-0" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-medium text-zorvyn-muted uppercase tracking-wider mb-2">
                Username
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zorvyn-muted" />
                <input
                  type="text"
                  value={form.username}
                  onChange={(e) => setForm({ ...form, username: e.target.value })}
                  placeholder="zorvyn123"
                  className="input-field pl-10"
                  required
                  autoComplete="username"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-zorvyn-muted uppercase tracking-wider mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zorvyn-muted" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="••••••••••"
                  className="input-field pl-10 pr-10"
                  required
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zorvyn-muted hover:text-zorvyn-text transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full flex items-center justify-center gap-2 mt-2"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Authenticating...
                </>
              ) : (
                <>
                  <Zap className="w-4 h-4" />
                  Sign In
                </>
              )}
            </button>
          </form>

          {/* Default credentials hint */}
          <div className="mt-6 pt-5 border-t border-zorvyn-border/40">
            <p className="text-xs text-zorvyn-muted text-center mb-3">Default credentials</p>
            <div className="grid grid-cols-3 gap-2 text-xs">
              {[
                { label: 'Admin', user: 'zorvyn123', pass: 'zorvyn1234', color: 'text-zorvyn-blue' },
                { label: 'Analyst', user: 'analyst', pass: 'password123', color: 'text-zorvyn-purple' },
                { label: 'Viewer', user: 'viewer', pass: 'password123', color: 'text-zorvyn-muted' },
              ].map((cred) => (
                <button
                  key={cred.label}
                  type="button"
                  onClick={() => setForm({ username: cred.user, password: cred.pass })}
                  className="flex flex-col items-center p-2 rounded-lg bg-zorvyn-surface border border-zorvyn-border/40 hover:border-zorvyn-blue/30 transition-colors"
                >
                  <span className={`font-semibold ${cred.color}`}>{cred.label}</span>
                  <span className="text-zorvyn-muted font-mono">{cred.user}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-zorvyn-muted text-xs mt-6">
          Developed by{' '}
          <span className="text-zorvyn-blue font-medium">Somesh Shukla</span>
          {' '}— Backend Engineer Assignment for Zorvyn
        </p>
      </div>
    </div>
  )
}
