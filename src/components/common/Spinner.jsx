import { clsx } from 'clsx'

export default function Spinner({ size = 'md', className }) {
  const sizes = { sm: 'w-4 h-4', md: 'w-6 h-6', lg: 'w-8 h-8' }
  return (
    <div className={clsx('relative', sizes[size], className)}>
      <div className="absolute inset-0 rounded-full border-2 border-accent-500/20" />
      <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-accent-500 animate-spin" />
    </div>
  )
}
