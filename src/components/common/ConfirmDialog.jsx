import Modal from './Modal'
import { AlertTriangle } from 'lucide-react'

export default function ConfirmDialog({ open, onClose, onConfirm, title, message, confirmLabel = 'Confirm', loading = false, danger = false }) {
  return (
    <Modal open={open} onClose={onClose} title=" " size="sm">
      <div className="text-center py-2">
        <div
          className="w-12 h-12 rounded-full mx-auto mb-4 flex items-center justify-center"
          style={{ background: danger ? 'rgba(244,63,94,0.12)' : 'rgba(251,191,36,0.12)' }}
        >
          <AlertTriangle size={22} style={{ color: danger ? '#f43f5e' : '#fbbf24' }} />
        </div>
        <h3 className="text-base font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>{title}</h3>
        <p className="text-sm mb-6" style={{ color: 'var(--text-muted)' }}>{message}</p>
        <div className="flex gap-3">
          <button onClick={onClose} className="btn-secondary flex-1" disabled={loading}>Cancel</button>
          <button onClick={onConfirm} disabled={loading} className={`flex-1 ${danger ? 'btn-danger' : 'btn-primary'}`}>
            {loading ? 'Processing...' : confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  )
}
