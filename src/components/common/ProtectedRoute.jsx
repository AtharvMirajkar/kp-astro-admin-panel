import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import LoadingScreen from './LoadingScreen'

export default function ProtectedRoute() {
  const { admin, loading } = useAuth()
  const location = useLocation()

  if (loading) return <LoadingScreen />
  if (!admin) return <Navigate to="/login" state={{ from: location }} replace />

  return <Outlet />
}
