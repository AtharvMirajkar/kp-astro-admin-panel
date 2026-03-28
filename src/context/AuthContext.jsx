import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { authAPI } from '../api'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [admin, setAdmin] = useState(null)
  const [loading, setLoading] = useState(true)

  // Bootstrap: try to restore session from localStorage
  useEffect(() => {
    const restore = async () => {
      const token = localStorage.getItem('accessToken')
      if (!token) { setLoading(false); return }

      try {
        const { data } = await authAPI.getProfile()
        setAdmin(data.data)
      } catch {
        localStorage.removeItem('accessToken')
        localStorage.removeItem('refreshToken')
      } finally {
        setLoading(false)
      }
    }
    restore()
  }, [])

  const login = useCallback(async (email, password) => {
    const { data } = await authAPI.login({ email, password })
    localStorage.setItem('accessToken', data.data.accessToken)
    localStorage.setItem('refreshToken', data.data.refreshToken)
    setAdmin(data.data.admin)
    return data
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('accessToken')
    localStorage.removeItem('refreshToken')
    setAdmin(null)
  }, [])

  const updateAdmin = useCallback((updatedAdmin) => {
    setAdmin((prev) => ({ ...prev, ...updatedAdmin }))
  }, [])

  const isSuperAdmin = admin?.role === 'superadmin'
  const hasPermission = (perm) => isSuperAdmin || admin?.permissions?.[perm]

  return (
    <AuthContext.Provider value={{ admin, loading, login, logout, updateAdmin, isSuperAdmin, hasPermission }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
