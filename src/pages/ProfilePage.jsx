import { useState } from 'react'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { User, Lock, Shield, Clock, Mail, Activity, Palette, Sun, Moon, Monitor } from 'lucide-react'
import { authAPI } from '../api'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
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
      <div
        className="flex items-center gap-3 px-6 py-4"
        style={{ borderBottom: '1px solid var(--border)' }}
      >
        <div className="w-9 h-9 rounded-xl bg-accent-500/10 flex items-center justify-center">
          <Icon size={18} className="text-accent-500" />
        </div>
        <div>
          <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{title}</h3>
          {subtitle && <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{subtitle}</p>}
        </div>
      </div>
      <div className="p-6">{children}</div>
    </div>
  )
}

export default function ProfilePage() {
  const { admin, updateAdmin } = useAuth()
  const { theme, setTheme, isDark } = useTheme()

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
      toast.success('Password changed successfully.')
      resetPass()
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to change password')
    } finally {
      setPassLoading(false)
    }
  }

  const themeOptions = [
    {
      value: 'light',
      label: 'Light',
      desc: 'Clean & bright',
      icon: Sun,
      preview: ['#f5f6fa', '#ffffff', '#3a5eff'],
    },
    {
      value: 'dark',
      label: 'Dark',
      desc: 'Easy on the eyes',
      icon: Moon,
      preview: ['#0a0c10', '#14171f', '#5e84ff'],
    },
  ]

  return (
    <div className="max-w-2xl mx-auto space-y-5 animate-slide-up">

      {/* Account overview card */}
      <div className="glass-card p-6 relative overflow-hidden">
        <div
          className="absolute right-0 top-0 h-full w-48 pointer-events-none"
          style={{ background: 'radial-gradient(ellipse at right, rgba(58,94,255,0.08), transparent 70%)' }}
        />
        <div className="flex items-center gap-4 relative z-10">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-accent-500 to-accent-700 flex items-center justify-center text-2xl font-bold text-white shadow-lg shadow-accent-500/25 flex-shrink-0">
            {admin?.name?.charAt(0)?.toUpperCase()}
          </div>
          <div>
            <h2 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>{admin?.name}</h2>
            <div className="flex items-center gap-2 mt-1">
              <Mail size={13} style={{ color: 'var(--text-muted)' }} />
              <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>{admin?.email}</span>
            </div>
            <div className="flex items-center gap-2 mt-1.5">
              <Badge variant={ROLE_BADGE[admin?.role] || 'gray'} className="capitalize">{admin?.role}</Badge>
              <Badge variant={admin?.isActive ? 'green' : 'red'}>{admin?.isActive ? 'Active' : 'Inactive'}</Badge>
            </div>
          </div>
        </div>
      </div>

      {/* Meta info */}
      <div className="grid grid-cols-2 gap-3">
        <div className="glass-card-light p-4 flex items-center gap-3">
          <Clock size={16} style={{ color: 'var(--text-muted)' }} className="flex-shrink-0" />
          <div>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Last Login</p>
            <p className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>
              {admin?.lastLoginAt
                ? new Date(admin.lastLoginAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                : 'First login'}
            </p>
          </div>
        </div>
        <div className="glass-card-light p-4 flex items-center gap-3">
          <Activity size={16} style={{ color: 'var(--text-muted)' }} className="flex-shrink-0" />
          <div>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Member Since</p>
            <p className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>
              {admin?.createdAt
                ? new Date(admin.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                : '—'}
            </p>
          </div>
        </div>
      </div>

      {/* ── Appearance / Theme ───────────────────────────────────────────────── */}
      <SectionCard title="Appearance" subtitle="Choose your preferred colour scheme" icon={Palette}>
        <div className="grid grid-cols-2 gap-3">
          {themeOptions.map(({ value, label, desc, icon: Icon, preview }) => {
            const active = theme === value
            return (
              <button
                key={value}
                onClick={() => setTheme(value)}
                className="relative group text-left rounded-2xl p-4 transition-all duration-200 overflow-hidden"
                style={{
                  background: active ? 'rgba(58,94,255,0.10)' : 'var(--bg-surface-2)',
                  border: active ? '2px solid #3a5eff' : '2px solid var(--border)',
                }}
              >
                {/* Mini theme preview */}
                <div
                  className="w-full h-14 rounded-xl mb-3 overflow-hidden flex flex-col gap-1 p-2"
                  style={{ background: preview[0] }}
                >
                  <div className="flex gap-1.5 items-center">
                    <div className="w-4 h-4 rounded" style={{ background: preview[1] }} />
                    <div className="flex-1 h-1.5 rounded-full" style={{ background: preview[1] }} />
                  </div>
                  <div className="flex gap-1">
                    <div className="w-8 h-2 rounded-full" style={{ background: preview[2], opacity: 0.9 }} />
                    <div className="flex-1 h-2 rounded-full" style={{ background: preview[1] }} />
                  </div>
                  <div className="flex gap-1">
                    <div className="flex-1 h-2 rounded-full" style={{ background: preview[1] }} />
                    <div className="w-6 h-2 rounded-full" style={{ background: preview[2], opacity: 0.5 }} />
                  </div>
                </div>

                {/* Label */}
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <Icon size={14} className={active ? 'text-accent-500' : ''} style={{ color: active ? '#3a5eff' : 'var(--text-muted)' }} />
                      <span
                        className="text-sm font-semibold"
                        style={{ color: active ? '#3a5eff' : 'var(--text-primary)' }}
                      >
                        {label}
                      </span>
                    </div>
                    <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{desc}</p>
                  </div>
                  {/* Checkmark */}
                  <div
                    className="w-5 h-5 rounded-full flex items-center justify-center transition-all"
                    style={{
                      background: active ? '#3a5eff' : 'var(--bg-surface-3)',
                      border: active ? 'none' : '2px solid var(--border)',
                    }}
                  >
                    {active && <span className="text-white text-xs">✓</span>}
                  </div>
                </div>
              </button>
            )
          })}
        </div>

        <p className="text-xs mt-4" style={{ color: 'var(--text-muted)' }}>
          💾 Your preference is saved and will persist across sessions.
        </p>
      </SectionCard>

      {/* ── Edit profile ─────────────────────────────────────────────────────── */}
      <SectionCard title="Profile Information" subtitle="Update your display name" icon={User}>
        <form onSubmit={handleProfile(onProfileSubmit)} className="space-y-4">
          <FormField label="Full Name" error={profileErrors.name?.message}>
            <input
              className={`input-field ${profileErrors.name ? 'input-field-error' : ''}`}
              placeholder="Your name"
              {...regProfile('name', {
                required: 'Name is required',
                minLength: { value: 2, message: 'At least 2 characters' },
                maxLength: { value: 100, message: 'Max 100 characters' },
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
            <p className="text-xs mt-1" style={{ color: 'var(--text-faint)' }}>
              Email cannot be changed from this panel.
            </p>
          </FormField>
          <div className="flex justify-end">
            <button type="submit" className="btn-primary" disabled={profileLoading}>
              {profileLoading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </SectionCard>

      {/* ── Change password ───────────────────────────────────────────────────── */}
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
                pattern: { value: /(?=.*[A-Z])(?=.*[0-9])/, message: 'Need uppercase letter & number' },
              })}
            />
          </FormField>
          <FormField label="Confirm New Password" error={passErrors.confirm?.message}>
            <PasswordInput
              placeholder="Re-enter new password"
              error={passErrors.confirm}
              {...regPass('confirm', {
                required: 'Please confirm new password',
                validate: v => v === newPassword || 'Passwords do not match',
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

      {/* ── Permissions overview ──────────────────────────────────────────────── */}
      <SectionCard title="Your Permissions" subtitle="Granted by your superadmin" icon={Shield}>
        {admin?.role === 'superadmin' ? (
          <div
            className="p-4 rounded-xl text-sm text-center"
            style={{ background: 'rgba(58,94,255,0.06)', border: '1px solid rgba(58,94,255,0.20)', color: '#5e84ff' }}
          >
            🛡 Superadmin — you have full access to all features
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2.5">
            {Object.entries(PERMISSIONS_META).map(([key, { label, icon }]) => {
              const granted = admin?.permissions?.[key]
              return (
                <div
                  key={key}
                  className="flex items-center gap-2.5 p-3 rounded-xl transition-colors"
                  style={{
                    border: granted
                      ? '1px solid rgba(16,185,129,0.22)'
                      : '1px solid var(--border)',
                    background: granted
                      ? 'rgba(16,185,129,0.06)'
                      : 'var(--bg-surface-2)',
                    opacity: granted ? 1 : 0.55,
                  }}
                >
                  <span className="text-base">{icon}</span>
                  <div>
                    <p
                      className="text-sm font-medium"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {label}
                    </p>
                    <p
                      className="text-xs"
                      style={{ color: granted ? '#10b981' : 'var(--text-faint)' }}
                    >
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
