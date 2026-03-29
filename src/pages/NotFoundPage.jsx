import { Link } from 'react-router-dom'
import { Home, AlertCircle } from 'lucide-react'

export default function NotFoundPage() {
  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{ background: 'var(--bg-base)' }}
    >
      <div className="text-center animate-fade-in">
        <div
          className="w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-6 glass-card"
        >
          <AlertCircle size={36} style={{ color: 'var(--text-faint)' }} />
        </div>
        <p className="text-6xl font-bold font-mono mb-3" style={{ color: 'var(--border-strong)' }}>
          404
        </p>
        <h1 className="text-xl font-bold mb-2" style={{ color: 'var(--text-secondary)' }}>
          Page not found
        </h1>
        <p className="text-sm mb-8" style={{ color: 'var(--text-muted)' }}>
          The page you're looking for doesn't exist or has been moved.
        </p>
        <Link to="/dashboard" className="btn-primary inline-flex">
          <Home size={16} /> Back to Dashboard
        </Link>
      </div>
    </div>
  )
}
