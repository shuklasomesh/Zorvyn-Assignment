import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { authApi } from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem('zorvyn_user')
      return stored ? JSON.parse(stored) : null
    } catch {
      return null
    }
  })
  const [loading, setLoading] = useState(true)

  // Verify token is still valid on mount
  useEffect(() => {
    const token = localStorage.getItem('zorvyn_token')
    if (!token) {
      setLoading(false)
      return
    }
    authApi.me()
      .then((res) => {
        setUser(res.data)
        localStorage.setItem('zorvyn_user', JSON.stringify(res.data))
      })
      .catch(() => {
        localStorage.removeItem('zorvyn_token')
        localStorage.removeItem('zorvyn_user')
        setUser(null)
      })
      .finally(() => setLoading(false))
  }, [])

  const login = useCallback(async (credentials) => {
    const res = await authApi.login(credentials)
    const { token, user: userData } = res.data
    localStorage.setItem('zorvyn_token', token)
    localStorage.setItem('zorvyn_user', JSON.stringify(userData))
    setUser(userData)
    return userData
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('zorvyn_token')
    localStorage.removeItem('zorvyn_user')
    setUser(null)
  }, [])

  const isAdmin = user?.role === 'ROLE_ADMIN'
  const isAnalyst = user?.role === 'ROLE_ANALYST' || isAdmin
  const isViewer = !!user

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, isAdmin, isAnalyst, isViewer }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
