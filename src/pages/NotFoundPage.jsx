import { Link } from 'react-router-dom'
import { Home, AlertCircle } from 'lucide-react'

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-ink-950 flex items-center justify-center p-4">
      <div className="text-center animate-fade-in">
        <div className="w-20 h-20 rounded-3xl bg-ink-900 border border-ink-800 flex items-center justify-center mx-auto mb-6">
          <AlertCircle size={36} className="text-ink-600" />
        </div>
        <p className="text-6xl font-bold text-ink-800 mb-3 font-mono">404</p>
        <h1 className="text-xl font-bold text-ink-200 mb-2">Page not found</h1>
        <p className="text-sm text-ink-500 mb-8">The page you're looking for doesn't exist or has been moved.</p>
        <Link to="/dashboard" className="btn-primary inline-flex">
          <Home size={16} /> Back to Dashboard
        </Link>
      </div>
    </div>
  )
}
