import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import LoadingScreen from './LoadingScreen'

export default function PublicRoute() {
  const { admin, loading } = useAuth()

  if (loading) return <LoadingScreen />
  if (admin) return <Navigate to="/dashboard" replace />

  return <Outlet />
}
