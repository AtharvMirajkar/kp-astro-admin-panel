import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { Mail, ArrowLeft, CheckCircle } from 'lucide-react'
import { authAPI } from '../api'
import AuthLayout from '../components/layout/AuthLayout'
import FormField from '../components/common/FormField'

export default function ForgotPasswordPage() {
  const [loading, setLoading] = useState(false)
  const [sent, setSent]       = useState(false)
  const { register, handleSubmit, formState: { errors } } = useForm()

  const onSubmit = async ({ email }) => {
    setLoading(true)
    try {
      await authAPI.forgotPassword(email)
      setSent(true)
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  if (sent) {
    return (
      <AuthLayout title="Check your email" subtitle="A reset link has been sent if the account exists">
        <div className="text-center py-4">
          <div className="w-14 h-14 rounded-full bg-emerald-500/15 flex items-center justify-center mx-auto mb-4">
            <CheckCircle size={26} className="text-emerald-400" />
          </div>
          <p className="text-sm mb-6" style={{ color: 'var(--text-muted)' }}>
            We've sent a password reset link to your email address. The link is valid for{' '}
            <span className="font-semibold" style={{ color: 'var(--text-secondary)' }}>15 minutes</span>.
          </p>
          <Link to="/login" className="btn-secondary w-full">
            <ArrowLeft size={16} /> Back to login
          </Link>
        </div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout
      title="Reset your password"
      subtitle="Enter your email and we'll send you a reset link"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <FormField label="Email address" error={errors.email?.message}>
          <div className="relative">
            <Mail
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              style={{ color: 'var(--text-muted)' }}
            />
            <input
              type="email"
              placeholder="admin@example.com"
              className={`input-field pl-10 ${errors.email ? 'input-field-error' : ''}`}
              {...register('email', {
                required: 'Email is required',
                pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email' },
              })}
            />
          </div>
        </FormField>

        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? (
            <span className="flex items-center gap-2">
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Sending…
            </span>
          ) : (
            'Send Reset Link'
          )}
        </button>

        <Link to="/login" className="btn-ghost w-full text-sm">
          <ArrowLeft size={15} /> Back to login
        </Link>
      </form>
    </AuthLayout>
  )
}
