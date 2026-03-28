import Modal from './Modal'
import { AlertTriangle } from 'lucide-react'

export default function ConfirmDialog({ open, onClose, onConfirm, title, message, confirmLabel = 'Confirm', loading = false, danger = false }) {
  return (
    <Modal open={open} onClose={onClose} title=" " size="sm">
      <div className="text-center py-2">
        <div className={`w-12 h-12 rounded-full mx-auto mb-4 flex items-center justify-center ${danger ? 'bg-rose-500/15' : 'bg-amber-500/15'}`}>
          <AlertTriangle size={22} className={danger ? 'text-rose-400' : 'text-amber-400'} />
        </div>
        <h3 className="text-base font-semibold text-ink-100 mb-2">{title}</h3>
        <p className="text-sm text-ink-400 mb-6">{message}</p>
        <div className="flex gap-3">
          <button onClick={onClose} className="btn-secondary flex-1" disabled={loading}>
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className={`flex-1 ${danger ? 'btn-danger' : 'btn-primary'}`}
          >
            {loading ? 'Processing...' : confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  )
}
