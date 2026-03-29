import { Sun, Moon } from 'lucide-react'
import { useTheme } from '../../context/ThemeContext'

/**
 * ThemeToggle — a smooth sun/moon toggle button.
 * variant="icon"   → compact icon-only button (for header)
 * variant="pill"   → labelled pill toggle (for sidebar/settings)
 */
export default function ThemeToggle({ variant = 'icon', className = '' }) {
  const { isDark, toggleTheme, theme } = useTheme()

  if (variant === 'pill') {
    return (
      <button
        onClick={toggleTheme}
        aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
        className={`flex items-center gap-2 w-full px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${className}`}
        style={{
          background: 'var(--bg-surface-2)',
          border: '1px solid var(--border)',
          color: 'var(--text-secondary)',
        }}
      >
        {/* Track */}
        <div className="relative flex-shrink-0">
          <div
            className="w-9 h-5 rounded-full transition-colors duration-300"
            style={{ background: isDark ? '#3a5eff' : '#d1d5ee' }}
          />
          <div
            className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow-sm transition-all duration-300 flex items-center justify-center`}
            style={{ left: isDark ? '18px' : '2px' }}
          >
            {isDark
              ? <Moon size={9} className="text-accent-600" />
              : <Sun size={9} className="text-amber-500" />
            }
          </div>
        </div>
        <span style={{ color: 'var(--text-secondary)' }}>
          {isDark ? 'Dark mode' : 'Light mode'}
        </span>
      </button>
    )
  }

  // Default: icon variant
  return (
    <button
      onClick={toggleTheme}
      aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
      className={`relative p-2 rounded-xl transition-all duration-200 group ${className}`}
      style={{
        background: 'var(--bg-surface-2)',
        border: '1px solid var(--border)',
        color: 'var(--text-muted)',
      }}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      {/* Sun icon — visible in dark mode */}
      <Sun
        size={17}
        className={`transition-all duration-300 ${
          isDark
            ? 'opacity-100 rotate-0 scale-100'
            : 'opacity-0 rotate-90 scale-50 absolute inset-0 m-auto'
        }`}
        style={{ color: isDark ? '#fbbf24' : 'var(--text-muted)' }}
      />
      {/* Moon icon — visible in light mode */}
      <Moon
        size={17}
        className={`transition-all duration-300 ${
          !isDark
            ? 'opacity-100 rotate-0 scale-100'
            : 'opacity-0 -rotate-90 scale-50 absolute inset-0 m-auto'
        }`}
        style={{ color: !isDark ? '#5e84ff' : 'var(--text-muted)' }}
      />
    </button>
  )
}
