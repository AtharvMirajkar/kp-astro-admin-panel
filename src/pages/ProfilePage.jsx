import { useState } from 'react'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { User, Lock, Shield, Clock, Mail, Activity } from 'lucide-react'
import { authAPI } from '../api'
import { useAuth } from '../context/AuthContext'
import FormField from '../components/common/FormField'
import PasswordInput from '../components/common/PasswordInput'
import Badge from '../components/common/Badge'

const ROLE_BADGE = { superadmin: 'red', admin: 'blue', editor: 'amber' }

const PERMISSIONS_META = {
  manageNotifications: { label: 'Notifications', icon: '🔔' },
  manageHoroscope:     { label: 'Horoscope',     icon: '⭐' },
  manageHealthData:    { label: 'Health Data',    icon: '🏥' },
  manageUsers:         { label: 'Users',          icon: '👥' },
  manageAdmins:        { label: 'Admins',         icon: '🛡' },
}

function SectionCard({ title, subtitle, icon: Icon, children }) {
  return (
    <div className="glass-card overflow-hidden">
      <div className="flex items-center gap-3 px-6 py-4 border-b border-ink-800/60">
        <div className="w-9 h-9 rounded-xl bg-accent-500/10 flex items-center justify-center">
          <Icon size={18} className="text-accent-400" />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-ink-100">{title}</h3>
          {subtitle && <p className="text-xs text-ink-500">{subtitle}</p>}
        </div>
      </div>
      <div className="p-6">{children}</div>
    </div>
  )
}

export default function ProfilePage() {
  const { admin, updateAdmin } = useAuth()

  // Profile form
  const [profileLoading, setProfileLoading] = useState(false)
  const { register: regProfile, handleSubmit: handleProfile, formState: { errors: profileErrors } } = useForm({
    defaultValues: { name: admin?.name }
  })

  // Password form
  const [passLoading, setPassLoading] = useState(false)
  const { register: regPass, handleSubmit: handlePass, watch, reset: resetPass, formState: { errors: passErrors } } = useForm()
  const newPassword = watch('newPassword')

  const onProfileSubmit = async ({ name }) => {
    setProfileLoading(true)
    try {
      const { data } = await authAPI.updateProfile({ name })
      updateAdmin(data.data)
      toast.success('Profile updated!')
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update profile')
    } finally {
      setProfileLoading(false)
    }
  }

  const onPasswordSubmit = async ({ currentPassword, newPassword }) => {
    setPassLoading(true)
    try {
      await authAPI.changePassword({ currentPassword, newPassword })
      toast.success('Password changed! Please use your new password next time.')
      resetPass()
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to change password')
    } finally {
      setPassLoading(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-5 animate-slide-up">
      {/* Account overview card */}
      <div className="glass-card p-6 relative overflow-hidden">
        <div className="absolute right-0 top-0 h-full w-48 opacity-5 pointer-events-none"
          style={{ background: 'radial-gradient(ellipse at right, #5e84ff, transparent 70%)' }}
        />
        <div className="flex items-center gap-4 relative z-10">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-accent-500 to-accent-700 flex items-center justify-center text-2xl font-bold text-white shadow-lg shadow-accent-500/20 flex-shrink-0">
            {admin?.name?.charAt(0)?.toUpperCase()}
          </div>
          <div>
            <h2 className="text-xl font-bold text-ink-100">{admin?.name}</h2>
            <div className="flex items-center gap-2 mt-1">
              <Mail size={13} className="text-ink-500" />
              <span className="text-sm text-ink-400">{admin?.email}</span>
            </div>
            <div className="flex items-center gap-2 mt-1">
              <Badge variant={ROLE_BADGE[admin?.role] || 'gray'} className="capitalize">
                {admin?.role}
              </Badge>
              <Badge variant={admin?.isActive ? 'green' : 'red'}>
                {admin?.isActive ? 'Active' : 'Inactive'}
              </Badge>
            </div>
          </div>
        </div>
      </div>

      {/* Meta info */}
      <div className="grid grid-cols-2 gap-3">
        <div className="glass-card-light p-4 flex items-center gap-3">
          <Clock size={16} className="text-ink-500 flex-shrink-0" />
          <div>
            <p className="text-xs text-ink-500">Last Login</p>
            <p className="text-sm font-medium text-ink-200">
              {admin?.lastLoginAt ? new Date(admin.lastLoginAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'First login'}
            </p>
          </div>
        </div>
        <div className="glass-card-light p-4 flex items-center gap-3">
          <Activity size={16} className="text-ink-500 flex-shrink-0" />
          <div>
            <p className="text-xs text-ink-500">Member Since</p>
            <p className="text-sm font-medium text-ink-200">
              {admin?.createdAt ? new Date(admin.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—'}
            </p>
          </div>
        </div>
      </div>

      {/* Edit profile */}
      <SectionCard title="Profile Information" subtitle="Update your display name" icon={User}>
        <form onSubmit={handleProfile(onProfileSubmit)} className="space-y-4">
          <FormField label="Full Name" error={profileErrors.name?.message}>
            <input
              className={`input-field ${profileErrors.name ? 'input-field-error' : ''}`}
              placeholder="Your name"
              {...regProfile('name', {
                required: 'Name is required',
                minLength: { value: 2, message: 'At least 2 characters' },
                maxLength: { value: 100, message: 'Max 100 characters' }
              })}
            />
          </FormField>
          <FormField label="Email Address">
            <input
              className="input-field opacity-60 cursor-not-allowed"
              value={admin?.email}
              disabled
              readOnly
            />
            <p className="text-xs text-ink-600 mt-1">Email cannot be changed from this panel.</p>
          </FormField>
          <div className="flex justify-end">
            <button type="submit" className="btn-primary" disabled={profileLoading}>
              {profileLoading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </SectionCard>

      {/* Change password */}
      <SectionCard title="Change Password" subtitle="Keep your account secure" icon={Lock}>
        <form onSubmit={handlePass(onPasswordSubmit)} className="space-y-4">
          <FormField label="Current Password" error={passErrors.currentPassword?.message}>
            <PasswordInput
              placeholder="Enter current password"
              error={passErrors.currentPassword}
              {...regPass('currentPassword', { required: 'Current password is required' })}
            />
          </FormField>
          <FormField label="New Password" error={passErrors.newPassword?.message}>
            <PasswordInput
              placeholder="Min 8 chars, 1 uppercase, 1 number"
              error={passErrors.newPassword}
              {...regPass('newPassword', {
                required: 'New password is required',
                minLength: { value: 8, message: 'At least 8 characters' },
                pattern: { value: /(?=.*[A-Z])(?=.*[0-9])/, message: 'Need uppercase letter & number' }
              })}
            />
          </FormField>
          <FormField label="Confirm New Password" error={passErrors.confirm?.message}>
            <PasswordInput
              placeholder="Re-enter new password"
              error={passErrors.confirm}
              {...regPass('confirm', {
                required: 'Please confirm new password',
                validate: v => v === newPassword || 'Passwords do not match'
              })}
            />
          </FormField>
          <div className="flex justify-end">
            <button type="submit" className="btn-primary" disabled={passLoading}>
              {passLoading ? 'Updating...' : 'Update Password'}
            </button>
          </div>
        </form>
      </SectionCard>

      {/* Permissions overview */}
      <SectionCard title="Your Permissions" subtitle="Granted by your superadmin" icon={Shield}>
        {admin?.role === 'superadmin' ? (
          <div className="p-4 bg-accent-500/5 border border-accent-500/20 rounded-xl text-sm text-accent-300 text-center">
            🛡 Superadmin — you have full access to all features
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2.5">
            {Object.entries(PERMISSIONS_META).map(([key, { label, icon }]) => {
              const granted = admin?.permissions?.[key]
              return (
                <div key={key} className={`flex items-center gap-2.5 p-3 rounded-xl border transition-colors ${
                  granted
                    ? 'border-emerald-500/20 bg-emerald-500/5'
                    : 'border-ink-800 bg-ink-900/30 opacity-50'
                }`}>
                  <span className="text-base">{icon}</span>
                  <div>
                    <p className={`text-sm font-medium ${granted ? 'text-ink-200' : 'text-ink-500'}`}>{label}</p>
                    <p className={`text-xs ${granted ? 'text-emerald-400' : 'text-ink-600'}`}>
                      {granted ? 'Granted' : 'Restricted'}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </SectionCard>
    </div>
  )
}
