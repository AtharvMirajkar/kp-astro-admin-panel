import { useState } from 'react'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { authAPI } from '../../api'
import Modal from '../common/Modal'
import FormField from '../common/FormField'
import PasswordInput from '../common/PasswordInput'

const PERMISSIONS = [
  { key: 'manageNotifications', label: 'Manage Notifications' },
  { key: 'manageHoroscope', label: 'Manage Horoscope' },
  { key: 'manageHealthData', label: 'Manage Health Data' },
  { key: 'manageUsers', label: 'Manage Users' },
  { key: 'manageAdmins', label: 'Manage Admins' },
]

export default function RegisterAdminModal({ open, onClose, onSuccess }) {
  const [loading, setLoading] = useState(false)
  const { register, handleSubmit, watch, reset, formState: { errors } } = useForm({
    defaultValues: {
      role: 'admin',
      permissions: { manageNotifications: true, manageHoroscope: true, manageHealthData: true }
    }
  })
  const role = watch('role')

  const onSubmit = async (values) => {
    setLoading(true)
    try {
      const permissions = {}
      PERMISSIONS.forEach(p => {
        permissions[p.key] = !!values.permissions?.[p.key]
      })
      await authAPI.register({
        name: values.name,
        email: values.email,
        password: values.password,
        role: values.role,
        permissions: values.role === 'superadmin' ? undefined : permissions
      })
      toast.success('Admin account created!')
      reset()
      onSuccess?.()
      onClose()
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to create admin')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Create New Admin" size="md">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <FormField label="Full Name" error={errors.name?.message} className="col-span-2 sm:col-span-1">
            <input
              className={`input-field ${errors.name ? 'input-field-error' : ''}`}
              placeholder="Jane Doe"
              {...register('name', {
                required: 'Name is required',
                minLength: { value: 2, message: 'At least 2 characters' }
              })}
            />
          </FormField>
          <FormField label="Role" error={errors.role?.message} className="col-span-2 sm:col-span-1">
            <select
              className="input-field"
              {...register('role', { required: true })}
            >
              <option value="admin">Admin</option>
              <option value="editor">Editor</option>
              <option value="superadmin">Superadmin</option>
            </select>
          </FormField>
        </div>

        <FormField label="Email Address" error={errors.email?.message}>
          <input
            type="email"
            className={`input-field ${errors.email ? 'input-field-error' : ''}`}
            placeholder="admin@example.com"
            {...register('email', {
              required: 'Email is required',
              pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email' }
            })}
          />
        </FormField>

        <FormField label="Password" error={errors.password?.message}>
          <PasswordInput
            placeholder="Min 8 chars, 1 uppercase, 1 number"
            error={errors.password}
            {...register('password', {
              required: 'Password is required',
              minLength: { value: 8, message: 'At least 8 characters' },
              pattern: { value: /(?=.*[A-Z])(?=.*[0-9])/, message: 'Need uppercase & number' }
            })}
          />
        </FormField>

        {role !== 'superadmin' && (
          <FormField label="Permissions">
            <div className="grid grid-cols-1 gap-2 p-3 bg-ink-900/50 rounded-xl border border-ink-800">
              {PERMISSIONS.map(({ key, label }) => (
                <label key={key} className="flex items-center gap-2.5 cursor-pointer group">
                  <input
                    type="checkbox"
                    className="w-4 h-4 rounded border-ink-700 bg-ink-800 text-accent-500 focus:ring-accent-500/30 cursor-pointer"
                    {...register(`permissions.${key}`)}
                  />
                  <span className="text-sm text-ink-300 group-hover:text-ink-100 transition-colors">{label}</span>
                </label>
              ))}
            </div>
          </FormField>
        )}

        <div className="flex gap-3 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary flex-1" disabled={loading}>
            Cancel
          </button>
          <button type="submit" className="btn-primary flex-1" disabled={loading}>
            {loading ? (
              <span className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Creating...
              </span>
            ) : 'Create Admin'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
