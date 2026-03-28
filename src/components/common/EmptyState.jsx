import { clsx } from 'clsx'

export default function EmptyState({ icon: Icon, title, description, action, className }) {
  return (
    <div className={clsx('flex flex-col items-center justify-center py-16 text-center', className)}>
      {Icon && (
        <div className="w-14 h-14 rounded-2xl bg-ink-800 flex items-center justify-center mb-4">
          <Icon size={24} className="text-ink-500" />
        </div>
      )}
      <p className="text-base font-semibold text-ink-300 mb-1">{title}</p>
      {description && <p className="text-sm text-ink-500 max-w-xs">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}
