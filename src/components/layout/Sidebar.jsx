import { NavLink, useNavigate } from 'react-router-dom'
import { clsx } from 'clsx'
import {
  LayoutDashboard, Users, UserCircle, LogOut, X,
  Shield, Sparkles, ChevronRight, Bell, Star, Heart, UsersRound
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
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
      { to: '/horoscope',   label: 'Horoscope',      icon: Star,         perm: 'manageHoroscope' },
      { to: '/health-data', label: 'Health Data',     icon: Heart,        perm: 'manageHealthData' },
      { to: '/notifications', label: 'Notifications', icon: Bell,         perm: 'manageNotifications' },
    ],
  },
  {
    label: 'Users',
    items: [
      { to: '/users',   label: 'App Users',        icon: UsersRound,   perm: 'manageUsers' },
      { to: '/admins',  label: 'Admin Accounts',   icon: Users,        superAdminOnly: true },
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

  const handleLogout = () => {
    logout()
    toast.success('Logged out successfully')
    navigate('/login')
  }

  return (
    <aside
      className={clsx(
        'fixed top-0 left-0 h-full w-64 bg-ink-900 border-r border-ink-800/60 z-30',
        'flex flex-col transition-transform duration-300 ease-in-out',
        'lg:translate-x-0',
        open ? 'translate-x-0' : '-translate-x-full'
      )}
    >
      {/* Logo */}
      <div className="flex items-center justify-between h-16 px-5 border-b border-ink-800/60 flex-shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-accent-500 flex items-center justify-center">
            <Sparkles size={16} className="text-white" />
          </div>
          <div>
            <p className="text-sm font-bold text-ink-100 leading-none">Kundali</p>
            <p className="text-xs text-ink-500 leading-none mt-0.5">Admin Panel</p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="lg:hidden p-1.5 rounded-lg text-ink-500 hover:text-ink-300 hover:bg-ink-800 transition-colors"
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
              <p className="text-xs font-semibold text-ink-600 uppercase tracking-wider px-3 py-1 mb-0.5">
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
                          <ChevronRight size={14} className="text-accent-500 flex-shrink-0" />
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

      {/* User footer */}
      <div className="p-3 border-t border-ink-800/60 flex-shrink-0">
        <div className="glass-card-light p-3 mb-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-accent-500 to-accent-700 flex items-center justify-center flex-shrink-0">
              <span className="text-sm font-bold text-white">
                {admin?.name?.charAt(0)?.toUpperCase()}
              </span>
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-ink-100 truncate">{admin?.name}</p>
              <div className="flex items-center gap-1">
                <Shield size={10} className="text-accent-400" />
                <span className="text-xs text-ink-500 capitalize">{admin?.role}</span>
              </div>
            </div>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full sidebar-item text-rose-400 hover:text-rose-300 hover:bg-rose-500/10"
        >
          <LogOut size={18} />
          <span>Log out</span>
        </button>
      </div>
    </aside>
  )
}
