import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { clsx } from 'clsx'
import {
  LayoutDashboard, Users, UserCircle, LogOut, X,
  Shield, Sparkles, ChevronRight, Bell, Star, Heart, UsersRound
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import ThemeToggle from '../common/ThemeToggle'
import toast from 'react-hot-toast'

const navGroups = [
  {
    label: 'Overview',
    items: [
      { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    ],
  },
  {
    label: 'App Content',
    items: [
      { to: '/horoscope',     label: 'Horoscope',      icon: Star,        perm: 'manageHoroscope' },
      { to: '/health-data',   label: 'Health Data',    icon: Heart,       perm: 'manageHealthData' },
      { to: '/notifications', label: 'Notifications',  icon: Bell,        perm: 'manageNotifications' },
    ],
  },
  {
    label: 'Users',
    items: [
      { to: '/users',  label: 'App Users',      icon: UsersRound, perm: 'manageUsers' },
      { to: '/admins', label: 'Admin Accounts', icon: Users,      superAdminOnly: true },
    ],
  },
  {
    label: 'Account',
    items: [
      { to: '/profile', label: 'My Profile', icon: UserCircle },
    ],
  },
]

export default function Sidebar({ open, onClose }) {
  const { admin, logout, isSuperAdmin, hasPermission } = useAuth()
  const navigate = useNavigate()

  const [loggingOut, setLoggingOut] = useState(false)

  const handleLogout = async () => {
    setLoggingOut(true)
    try {
      await logout()
      toast.success('Logged out successfully')
      navigate('/login')
    } catch {
      navigate('/login')
    } finally {
      setLoggingOut(false)
    }
  }

  return (
    <aside
      className={clsx(
        'fixed top-0 left-0 h-full w-64 z-30 flex flex-col',
        'transition-transform duration-300 ease-in-out',
        'lg:translate-x-0',
        open ? 'translate-x-0' : '-translate-x-full'
      )}
      style={{
        background: 'var(--sidebar-bg)',
        borderRight: '1px solid var(--sidebar-border)',
      }}
    >
      {/* Logo */}
      <div
        className="flex items-center justify-between h-16 px-5 flex-shrink-0"
        style={{ borderBottom: '1px solid var(--sidebar-border)' }}
      >
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-accent-500 flex items-center justify-center shadow-md shadow-accent-500/30">
            <Sparkles size={16} className="text-white" />
          </div>
          <div>
            <p className="text-sm font-bold leading-none" style={{ color: 'var(--text-primary)' }}>
              Kundali
            </p>
            <p className="text-xs leading-none mt-0.5" style={{ color: 'var(--text-muted)' }}>
              Admin Panel
            </p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="lg:hidden p-1.5 rounded-lg transition-colors"
          style={{ color: 'var(--text-muted)' }}
        >
          <X size={18} />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto p-3 space-y-4">
        {navGroups.map(({ label, items }) => {
          const visible = items.filter(item => {
            if (item.superAdminOnly) return isSuperAdmin
            if (item.perm) return isSuperAdmin || hasPermission(item.perm)
            return true
          })
          if (!visible.length) return null
          return (
            <div key={label}>
              <p
                className="text-xs font-semibold uppercase tracking-wider px-3 py-1 mb-0.5"
                style={{ color: 'var(--text-faint)' }}
              >
                {label}
              </p>
              <div className="space-y-0.5">
                {visible.map(({ to, label: itemLabel, icon: Icon }) => (
                  <NavLink
                    key={to}
                    to={to}
                    onClick={onClose}
                    className={({ isActive }) =>
                      clsx('sidebar-item group', isActive && 'sidebar-item-active')
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <Icon size={18} className="flex-shrink-0" />
                        <span className="flex-1">{itemLabel}</span>
                        {isActive && (
                          <ChevronRight size={14} className="flex-shrink-0 opacity-60" />
                        )}
                      </>
                    )}
                  </NavLink>
                ))}
              </div>
            </div>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="p-3 flex-shrink-0 space-y-2" style={{ borderTop: '1px solid var(--sidebar-border)' }}>
        {/* User card */}
        <div className="glass-card-light p-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-accent-500 to-accent-700 flex items-center justify-center flex-shrink-0 shadow-sm shadow-accent-500/25">
              <span className="text-sm font-bold text-white">
                {admin?.name?.charAt(0)?.toUpperCase()}
              </span>
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold truncate" style={{ color: 'var(--text-primary)' }}>
                {admin?.name}
              </p>
              <div className="flex items-center gap-1">
                <Shield size={10} className="text-accent-400" />
                <span className="text-xs capitalize" style={{ color: 'var(--text-muted)' }}>
                  {admin?.role}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Theme toggle pill */}
        <ThemeToggle variant="pill" />

        {/* Logout */}
        <button
          onClick={handleLogout}
          disabled={loggingOut}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 disabled:opacity-50"
          style={{ color: '#f43f5e' }}
          onMouseEnter={e => { if (!loggingOut) e.currentTarget.style.background = 'rgba(244,63,94,0.08)' }}
          onMouseLeave={e => { e.currentTarget.style.background = '' }}
        >
          <LogOut size={18} className={loggingOut ? 'animate-spin' : ''} />
          <span>{loggingOut ? 'Logging out…' : 'Log out'}</span>
        </button>
      </div>
    </aside>
  )
}
