import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export function ProtectedRoute() {
  const { user, loading } = useAuth()

  if (loading) return <p className="route-loading">Betöltés...</p>
  return user ? <Outlet /> : <Navigate to="/login" replace />
}

export function GuestRoute() {
  const { user, loading } = useAuth()

  if (loading) return <p className="route-loading">Betöltés...</p>
  return user ? <Navigate to="/profil" replace /> : <Outlet />
}
