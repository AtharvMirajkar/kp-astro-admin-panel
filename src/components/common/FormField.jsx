export default function FormField({ label, error, children, className }) {
  return (
    <div className={`space-y-1.5 ${className || ''}`}>
      {label && <label className="label">{label}</label>}
      {children}
      {error && (
        <p className="text-xs flex items-center gap-1 mt-1" style={{ color: '#f43f5e' }}>
          <span>⚠</span> {error}
        </p>
      )}
    </div>
  )
}
