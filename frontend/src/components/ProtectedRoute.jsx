import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute({ children, requireAdmin = false, requireAnalyst = false }) {
  const { user, loading, isAdmin, isAnalyst } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-zorvyn-bg">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-2 border-zorvyn-blue border-t-transparent rounded-full animate-spin" />
          <p className="text-zorvyn-muted text-sm">Loading Zorvyn Finance...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (requireAdmin && !isAdmin) {
    return <Navigate to="/dashboard" replace />
  }

  if (requireAnalyst && !isAnalyst) {
    return <Navigate to="/dashboard" replace />
  }

  return children
}
