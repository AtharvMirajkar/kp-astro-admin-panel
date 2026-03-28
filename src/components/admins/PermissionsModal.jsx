import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import { adminAPI } from '../../api'
import Modal from '../common/Modal'
import FormField from '../common/FormField'

const PERMISSIONS = [
  { key: 'manageNotifications', label: 'Manage Notifications', desc: 'Create and send push notifications' },
  { key: 'manageHoroscope', label: 'Manage Horoscope', desc: 'Edit daily horoscope content' },
  { key: 'manageHealthData', label: 'Manage Health Data', desc: 'Update health astrology data' },
  { key: 'manageUsers', label: 'Manage Users', desc: 'View and manage app users' },
  { key: 'manageAdmins', label: 'Manage Admins', desc: 'Create and manage admin accounts' },
]

export default function PermissionsModal({ open, onClose, admin, onSuccess }) {
  const [loading, setLoading] = useState(false)
  const [role, setRole] = useState('')
  const [perms, setPerms] = useState({})

  useEffect(() => {
    if (admin) {
      setRole(admin.role)
      setPerms({ ...admin.permissions })
    }
  }, [admin])

  const togglePerm = (key) => {
    setPerms(prev => ({ ...prev, [key]: !prev[key] }))
  }

  const handleSave = async () => {
    setLoading(true)
    try {
      const payload = { role }
      if (role !== 'superadmin') payload.permissions = perms
      await adminAPI.updatePermissions(admin.id, payload)
      toast.success('Permissions updated!')
      onSuccess?.()
      onClose()
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update permissions')
    } finally {
      setLoading(false)
    }
  }

  if (!admin) return null

  return (
    <Modal open={open} onClose={onClose} title="Edit Role & Permissions" size="md">
      <div className="space-y-5">
        {/* Admin info */}
        <div className="flex items-center gap-3 p-3 bg-ink-900/50 rounded-xl border border-ink-800">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-accent-500/40 to-accent-700/40 flex items-center justify-center font-bold text-accent-200">
            {admin.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="text-sm font-semibold text-ink-200">{admin.name}</p>
            <p className="text-xs text-ink-500">{admin.email}</p>
          </div>
        </div>

        <FormField label="Role">
          <select
            value={role}
            onChange={e => setRole(e.target.value)}
            className="input-field"
          >
            <option value="admin">Admin</option>
            <option value="editor">Editor</option>
            <option value="superadmin">Superadmin</option>
          </select>
        </FormField>

        {role !== 'superadmin' && (
          <FormField label="Permissions">
            <div className="space-y-2">
              {PERMISSIONS.map(({ key, label, desc }) => (
                <label key={key} className="flex items-start gap-3 p-3 rounded-xl bg-ink-900/50 border border-ink-800 cursor-pointer hover:border-ink-700 transition-colors group">
                  <div className="mt-0.5">
                    <button
                      type="button"
                      onClick={() => togglePerm(key)}
                      className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${
                        perms[key]
                          ? 'bg-accent-500 border-accent-500 text-white'
                          : 'border-ink-700 bg-ink-800 text-transparent'
                      }`}
                    >
                      ✓
                    </button>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-ink-200 group-hover:text-ink-100 transition-colors">{label}</p>
                    <p className="text-xs text-ink-500">{desc}</p>
                  </div>
                </label>
              ))}
            </div>
          </FormField>
        )}

        {role === 'superadmin' && (
          <div className="p-3 bg-amber-500/5 border border-amber-500/20 rounded-xl text-xs text-amber-400">
            ⚠ Superadmin has all permissions automatically granted.
          </div>
        )}

        <div className="flex gap-3">
          <button onClick={onClose} className="btn-secondary flex-1" disabled={loading}>Cancel</button>
          <button onClick={handleSave} className="btn-primary flex-1" disabled={loading}>
            {loading ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>
    </Modal>
  )
}
