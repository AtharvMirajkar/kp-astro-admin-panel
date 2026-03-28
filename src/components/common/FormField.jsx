import { clsx } from 'clsx'

export default function FormField({ label, error, children, className }) {
  return (
    <div className={clsx('space-y-1.5', className)}>
      {label && <label className="label">{label}</label>}
      {children}
      {error && (
        <p className="text-xs text-rose-400 flex items-center gap-1 mt-1">
          <span>⚠</span> {error}
        </p>
      )}
    </div>
  )
}
