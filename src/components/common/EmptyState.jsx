import { clsx } from 'clsx'

export default function EmptyState({ icon: Icon, title, description, action, className }) {
  return (
    <div className={clsx('flex flex-col items-center justify-center py-16 text-center', className)}>
      {Icon && (
        <div
          className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4"
          style={{ background: 'var(--bg-surface-3)' }}
        >
          <Icon size={24} style={{ color: 'var(--text-muted)' }} />
        </div>
      )}
      <p className="text-base font-semibold mb-1" style={{ color: 'var(--text-secondary)' }}>{title}</p>
      {description && (
        <p className="text-sm max-w-xs" style={{ color: 'var(--text-muted)' }}>{description}</p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}
