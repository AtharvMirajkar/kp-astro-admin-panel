import { useLocation, Link } from 'react-router-dom'
import { Menu, Bell } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import ThemeToggle from '../common/ThemeToggle'

const routeTitles = {
  '/dashboard':     { title: 'Dashboard',          sub: 'Overview & analytics' },
  '/admins':        { title: 'Admin Management',   sub: 'Manage roles & permissions' },
  '/notifications': { title: 'Notifications',      sub: 'Send push notifications to users' },
  '/horoscope':     { title: 'Daily Horoscope',    sub: 'Manage & scrape zodiac readings' },
  '/health-data':   { title: 'Health Astrology',   sub: 'Rashi + Lagna health readings' },
  '/users':         { title: 'App Users',          sub: 'Registered user birth details' },
  '/profile':       { title: 'My Profile',         sub: 'Account settings' },
}

export default function Header({ onMenuClick }) {
  const location = useLocation()
  const { admin } = useAuth()
  const info = routeTitles[location.pathname] || { title: 'Admin Panel', sub: '' }

  return (
    <header
      className="h-16 backdrop-blur-sm flex items-center px-5 gap-4 flex-shrink-0 sticky top-0 z-10"
      style={{
        background: 'var(--header-bg)',
        borderBottom: '1px solid var(--header-border)',
      }}
    >
      {/* Mobile menu button */}
      <button
        onClick={onMenuClick}
        className="lg:hidden p-2 rounded-xl transition-colors"
        style={{ color: 'var(--text-muted)' }}
        onMouseEnter={e => {
          e.currentTarget.style.background = 'var(--bg-surface-3)'
          e.currentTarget.style.color = 'var(--text-primary)'
        }}
        onMouseLeave={e => {
          e.currentTarget.style.background = ''
          e.currentTarget.style.color = 'var(--text-muted)'
        }}
      >
        <Menu size={20} />
      </button>

      {/* Page title */}
      <div className="flex-1 min-w-0">
        <h1 className="text-base font-bold leading-none" style={{ color: 'var(--text-primary)' }}>
          {info.title}
        </h1>
        {info.sub && (
          <p className="text-xs mt-0.5 leading-none" style={{ color: 'var(--text-muted)' }}>
            {info.sub}
          </p>
        )}
      </div>

      {/* Right actions */}
      <div className="flex items-center gap-2">
        {/* Theme toggle */}
        <ThemeToggle variant="icon" />

        {/* Notifications bell */}
        <button
          className="p-2 rounded-xl transition-colors relative"
          style={{ color: 'var(--text-muted)', background: 'var(--bg-surface-2)', border: '1px solid var(--border)' }}
          title="Notifications"
        >
          <Bell size={17} />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-accent-500 rounded-full" />
        </button>

        {/* Avatar */}
        <Link
          to="/profile"
          className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-xl transition-colors"
          style={{ color: 'var(--text-secondary)' }}
          onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-surface-3)'}
          onMouseLeave={e => e.currentTarget.style.background = ''}
        >
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-accent-500 to-accent-700 flex items-center justify-center flex-shrink-0">
            <span className="text-xs font-bold text-white">
              {admin?.name?.charAt(0)?.toUpperCase()}
            </span>
          </div>
          <span className="text-sm font-medium hidden sm:block">{admin?.name}</span>
        </Link>
      </div>
    </header>
  )
}
