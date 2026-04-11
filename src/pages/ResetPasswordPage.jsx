import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { ArrowLeft, CheckCircle } from 'lucide-react'
import { authAPI, tokenStore } from '../api'
import AuthLayout from '../components/layout/AuthLayout'
import FormField from '../components/common/FormField'
import PasswordInput from '../components/common/PasswordInput'

export default function ResetPasswordPage() {
  const [loading, setLoading]   = useState(false)
  const [success, setSuccess]   = useState(false)
  const [searchParams]          = useSearchParams()
  const navigate                = useNavigate()
  const token                   = searchParams.get('token')

  const { register, handleSubmit, watch, formState: { errors } } = useForm()
  const newPassword = watch('newPassword')

  const onSubmit = async ({ newPassword }) => {
    if (!token) { toast.error('Invalid or missing reset token.'); return }
    setLoading(true)
    try {
      const { data } = await authAPI.resetPassword({ token, newPassword })
      // Server returns a fresh access token — store in memory only.
      // The HttpOnly refresh cookie is also set by the server automatically.
      tokenStore.set(data.data.accessToken)
      setSuccess(true)
      setTimeout(() => navigate('/dashboard'), 2000)
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Reset failed. The link may have expired.')
    } finally {
      setLoading(false)
    }
  }

  if (!token) {
    return (
      <AuthLayout title="Invalid link" subtitle="This reset link is not valid">
        <p className="text-sm mb-5" style={{ color: 'var(--text-muted)' }}>
          The password reset link is missing or malformed. Please request a new one.
        </p>
        <Link to="/forgot-password" className="btn-primary w-full">Request new link</Link>
      </AuthLayout>
    )
  }

  if (success) {
    return (
      <AuthLayout title="Password reset!" subtitle="You'll be redirected momentarily">
        <div className="text-center py-2">
          <div className="w-14 h-14 rounded-full bg-emerald-500/15 flex items-center justify-center mx-auto mb-4">
            <CheckCircle size={26} className="text-emerald-400" />
          </div>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Redirecting to dashboard…</p>
        </div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout title="Set new password" subtitle="Choose a strong password for your account">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <FormField label="New Password" error={errors.newPassword?.message}>
          <PasswordInput
            placeholder="Min 8 chars, 1 uppercase, 1 number"
            error={errors.newPassword}
            {...register('newPassword', {
              required: 'New password is required',
              minLength: { value: 8, message: 'At least 8 characters' },
              pattern: { value: /(?=.*[A-Z])(?=.*[0-9])/, message: 'Must contain uppercase & number' },
            })}
          />
        </FormField>
        <FormField label="Confirm Password" error={errors.confirm?.message}>
          <PasswordInput
            placeholder="Re-enter your password"
            error={errors.confirm}
            {...register('confirm', {
              required: 'Please confirm your password',
              validate: (v) => v === newPassword || 'Passwords do not match',
            })}
          />
        </FormField>
        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading
            ? <span className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Resetting…
              </span>
            : 'Reset Password'}
        </button>
        <Link to="/login" className="btn-ghost w-full text-sm">
          <ArrowLeft size={15} /> Back to login
        </Link>
      </form>
    </AuthLayout>
  )
}
