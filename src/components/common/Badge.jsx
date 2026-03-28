import { clsx } from 'clsx'

const variants = {
  green: 'badge-green',
  red: 'badge-red',
  blue: 'badge-blue',
  amber: 'badge-amber',
  gray: 'badge-gray',
}

export default function Badge({ children, variant = 'gray', className }) {
  return (
    <span className={clsx(variants[variant], className)}>
      {children}
    </span>
  )
}
