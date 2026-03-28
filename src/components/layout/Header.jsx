import { useLocation, Link } from 'react-router-dom'
import { Menu, Bell, Settings } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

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
    <header className="h-16 bg-ink-900/80 backdrop-blur-sm border-b border-ink-800/60 flex items-center px-6 gap-4 flex-shrink-0 sticky top-0 z-10">
      {/* Mobile menu */}
      <button
        onClick={onMenuClick}
        className="lg:hidden p-2 rounded-lg text-ink-400 hover:text-ink-100 hover:bg-ink-800 transition-colors"
      >
        <Menu size={20} />
      </button>

      {/* Page title */}
      <div className="flex-1 min-w-0">
        <h1 className="text-base font-bold text-ink-100 leading-none">{info.title}</h1>
        {info.sub && (
          <p className="text-xs text-ink-500 mt-0.5 leading-none">{info.sub}</p>
        )}
      </div>

      {/* Right actions */}
      <div className="flex items-center gap-2">
        <button className="p-2 rounded-lg text-ink-400 hover:text-ink-100 hover:bg-ink-800 transition-colors relative">
          <Bell size={18} />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-accent-500 rounded-full" />
        </button>
        <Link
          to="/profile"
          className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-xl hover:bg-ink-800 transition-colors"
        >
          <div className="w-7 h-7 rounded-md bg-gradient-to-br from-accent-500 to-accent-700 flex items-center justify-center">
            <span className="text-xs font-bold text-white">
              {admin?.name?.charAt(0)?.toUpperCase()}
            </span>
          </div>
          <span className="text-sm font-medium text-ink-300 hidden sm:block">{admin?.name}</span>
        </Link>
      </div>
    </header>
  )
}
