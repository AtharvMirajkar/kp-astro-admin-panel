import { useState, useEffect, useCallback } from 'react'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import {
  UsersRound, Search, Eye, Trash2, Edit2,
  Calendar, MapPin, Smartphone, Bell, Clock
} from 'lucide-react'
import { usersAPI } from '../api'
import Badge from '../components/common/Badge'
import Spinner from '../components/common/Spinner'
import Pagination from '../components/common/Pagination'
import EmptyState from '../components/common/EmptyState'
import ConfirmDialog from '../components/common/ConfirmDialog'
import Modal from '../components/common/Modal'
import FormField from '../components/common/FormField'

const LIMIT = 15
const GENDER_BADGE = { male: 'blue', female: 'amber', other: 'gray', prefer_not_to_say: 'gray' }

function DetailCell({ icon: Icon, label, value, mono = false, valueStyle = {} }) {
  return (
    <div className="p-3 rounded-xl" style={{ background: 'var(--bg-surface-2)', border: '1px solid var(--border)' }}>
      <div className="flex items-center gap-1.5 mb-1">
        <Icon size={12} style={{ color: 'var(--text-muted)' }} />
        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{label}</p>
      </div>
      <p className={`text-sm font-medium truncate ${mono ? 'font-mono text-xs' : ''}`}
        style={{ color: 'var(--text-secondary)', ...valueStyle }}>
        {value || '—'}
      </p>
    </div>
  )
}

function UserDetailModal({ user, open, onClose, onEdit }) {
  if (!user) return null
  const dob = user.dateOfBirth
    ? new Date(user.dateOfBirth).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
    : '—'
  return (
    <Modal open={open} onClose={onClose} title="User Details" size="md">
      <div className="space-y-4">
        <div className="flex items-center gap-4 p-4 rounded-xl"
          style={{ background: 'var(--bg-surface-2)', border: '1px solid var(--border)' }}>
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-accent-500/30 to-accent-700/30 flex items-center justify-center text-xl font-bold text-accent-400 flex-shrink-0">
            {user.name?.charAt(0)?.toUpperCase()}
          </div>
          <div>
            <p className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>{user.name}</p>
            <Badge variant={GENDER_BADGE[user.gender] || 'gray'} className="capitalize mt-1">
              {user.gender?.replace(/_/g, ' ')}
            </Badge>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          <DetailCell icon={Calendar}   label="Date of Birth"  value={dob} />
          <DetailCell icon={Clock}      label="Time of Birth"  value={user.timeOfBirth} />
          <DetailCell icon={MapPin}     label="Place of Birth" value={user.placeOfBirth} />
          <DetailCell icon={Smartphone} label="Device ID"      value={user.deviceId ? user.deviceId.substring(0, 20) + '…' : '—'} mono />
          <DetailCell icon={Bell}       label="FCM Token"      value={user.fcmToken ? '✓ Registered' : '✗ Not set'}
            valueStyle={{ color: user.fcmToken ? '#10b981' : '#f43f5e' }} />
          <DetailCell icon={Calendar}   label="Registered"     value={user.createdAt ? new Date(user.createdAt).toLocaleDateString() : '—'} />
        </div>
        <div className="flex gap-2 pt-1">
          <button onClick={onClose} className="btn-secondary flex-1">Close</button>
          <button onClick={() => { onClose(); onEdit(user) }} className="btn-primary flex-1">
            <Edit2 size={14} /> Edit User
          </button>
        </div>
      </div>
    </Modal>
  )
}

function EditUserModal({ user, open, onClose, onSuccess }) {
  const [loading, setLoading] = useState(false)
  const { register, handleSubmit, reset, formState: { errors } } = useForm()
  useEffect(() => {
    if (user) reset({
      name: user.name, gender: user.gender, timeOfBirth: user.timeOfBirth,
      placeOfBirth: user.placeOfBirth,
      dateOfBirth: user.dateOfBirth ? user.dateOfBirth.split('T')[0] : '',
    })
  }, [user, reset])
  const onSubmit = async (values) => {
    setLoading(true)
    try {
      await usersAPI.update(user._id, values)
      toast.success('User updated successfully')
      onSuccess?.(); onClose()
    } catch (err) { toast.error(err?.response?.data?.message || 'Failed to update user') }
    finally { setLoading(false) }
  }
  return (
    <Modal open={open} onClose={onClose} title="Edit User" size="md">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <FormField label="Full Name" error={errors.name?.message} className="col-span-2">
            <input className={`input-field ${errors.name ? 'input-field-error' : ''}`}
              {...register('name', { required: 'Name is required', minLength: { value: 2, message: 'Min 2 chars' } })} />
          </FormField>
          <FormField label="Gender" error={errors.gender?.message}>
            <select className="input-field" {...register('gender', { required: 'Required' })}>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
              <option value="prefer_not_to_say">Prefer not to say</option>
            </select>
          </FormField>
          <FormField label="Date of Birth" error={errors.dateOfBirth?.message}>
            <input type="date" className="input-field" max={new Date().toISOString().split('T')[0]}
              {...register('dateOfBirth', { required: 'Required' })} />
          </FormField>
          <FormField label="Time of Birth" error={errors.timeOfBirth?.message}>
            <input type="time" className="input-field" {...register('timeOfBirth', { required: 'Required' })} />
          </FormField>
          <FormField label="Place of Birth" error={errors.placeOfBirth?.message}>
            <input className="input-field" placeholder="City, Country"
              {...register('placeOfBirth', { required: 'Required' })} />
          </FormField>
        </div>
        <div className="flex gap-3 pt-1">
          <button type="button" onClick={onClose} className="btn-secondary flex-1" disabled={loading}>Cancel</button>
          <button type="submit" className="btn-primary flex-1" disabled={loading}>
            {loading ? 'Saving…' : 'Save Changes'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

function ActionBtn({ icon: Icon, onClick, hoverColor, hoverBg, title }) {
  return (
    <button onClick={onClick} title={title}
      className="p-1.5 rounded-lg transition-all duration-150"
      style={{ color: 'var(--text-muted)' }}
      onMouseEnter={e => { e.currentTarget.style.color = hoverColor; e.currentTarget.style.background = hoverBg }}
      onMouseLeave={e => { e.currentTarget.style.color = 'var(--text-muted)'; e.currentTarget.style.background = '' }}>
      <Icon size={15} />
    </button>
  )
}

export default function UsersPage() {
  const [users, setUsers]           = useState([])
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 })
  const [loading, setLoading]       = useState(true)
  const [page, setPage]             = useState(1)
  const [search, setSearch]         = useState('')
  const [genderFilter, setGenderFilter] = useState('')
  const [viewUser, setViewUser]     = useState(null)
  const [editUser, setEditUser]     = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleteLoading, setDeleteLoading] = useState(false)

  const fetchUsers = useCallback(async () => {
    setLoading(true)
    try {
      const params = { page, limit: LIMIT }
      if (genderFilter) params.gender = genderFilter
      const { data } = await usersAPI.getAll(params)
      setUsers(data.data || [])
      setPagination(data.pagination || { total: 0, page: 1, totalPages: 1 })
    } catch { toast.error('Failed to load users') }
    finally { setLoading(false) }
  }, [page, genderFilter])

  useEffect(() => { fetchUsers() }, [fetchUsers])

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleteLoading(true)
    try {
      await usersAPI.delete(deleteTarget._id)
      toast.success('User deleted')
      setDeleteTarget(null)
      fetchUsers()
    } catch (err) { toast.error(err?.response?.data?.message || 'Failed to delete user') }
    finally { setDeleteLoading(false) }
  }

  const filtered = search
    ? users.filter(u =>
        u.name?.toLowerCase().includes(search.toLowerCase()) ||
        u.placeOfBirth?.toLowerCase().includes(search.toLowerCase()) ||
        u.deviceId?.toLowerCase().includes(search.toLowerCase()))
    : users

  return (
    <div className="space-y-5 animate-slide-up">
      <div className="flex items-center justify-between">
        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
          <span className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>{pagination.total}</span> registered app users
        </p>
      </div>

      {/* Filters */}
      <div className="glass-card p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
            <input className="input-field pl-10" placeholder="Search by name, place, or device ID…"
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <select value={genderFilter} onChange={e => { setGenderFilter(e.target.value); setPage(1) }}
            className="input-field w-auto min-w-[140px]">
            <option value="">All Genders</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
            <option value="prefer_not_to_say">Prefer not to say</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="glass-card overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20"><Spinner size="lg" /></div>
        ) : filtered.length === 0 ? (
          <EmptyState icon={UsersRound} title="No users found" description="No app users match your current filters." />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr>
                    <th className="table-th">User</th>
                    <th className="table-th">Gender</th>
                    <th className="table-th hidden md:table-cell">Date of Birth</th>
                    <th className="table-th hidden md:table-cell">Place of Birth</th>
                    <th className="table-th hidden lg:table-cell">FCM</th>
                    <th className="table-th hidden lg:table-cell">Registered</th>
                    <th className="table-th w-28">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(u => (
                    <tr key={u._id} className="table-row">
                      <td className="table-td">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent-500/20 to-accent-700/20 flex items-center justify-center text-xs font-bold text-accent-400 flex-shrink-0">
                            {u.name?.charAt(0)?.toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold truncate" style={{ color: 'var(--text-secondary)' }}>{u.name}</p>
                            <p className="text-xs truncate font-mono" style={{ color: 'var(--text-faint)' }}>{u.deviceId?.substring(0, 18)}…</p>
                          </div>
                        </div>
                      </td>
                      <td className="table-td">
                        <Badge variant={GENDER_BADGE[u.gender] || 'gray'} className="capitalize">{u.gender?.replace(/_/g, ' ')}</Badge>
                      </td>
                      <td className="table-td hidden md:table-cell" style={{ color: 'var(--text-muted)' }}>
                        {u.dateOfBirth ? new Date(u.dateOfBirth).toLocaleDateString('en-IN') : '—'}
                      </td>
                      <td className="table-td hidden md:table-cell max-w-[160px]" style={{ color: 'var(--text-muted)' }}>
                        <span className="truncate block">{u.placeOfBirth}</span>
                      </td>
                      <td className="table-td hidden lg:table-cell">
                        <div className="flex items-center gap-1.5">
                          <div className="w-1.5 h-1.5 rounded-full" style={{ background: u.fcmToken ? '#34d399' : '#fb7185' }} />
                          <span className="text-xs" style={{ color: u.fcmToken ? '#34d399' : '#fb7185' }}>
                            {u.fcmToken ? 'Active' : 'None'}
                          </span>
                        </div>
                      </td>
                      <td className="table-td hidden lg:table-cell text-xs" style={{ color: 'var(--text-muted)' }}>
                        {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '—'}
                      </td>
                      <td className="table-td">
                        <div className="flex items-center gap-0.5">
                          <ActionBtn icon={Eye}    onClick={() => setViewUser(u)}      hoverColor="#5e84ff" hoverBg="rgba(58,94,255,0.10)" title="View details" />
                          <ActionBtn icon={Edit2}  onClick={() => setEditUser(u)}      hoverColor="#34d399" hoverBg="rgba(52,211,153,0.10)" title="Edit user" />
                          <ActionBtn icon={Trash2} onClick={() => setDeleteTarget(u)}  hoverColor="#fb7185" hoverBg="rgba(244,63,94,0.10)"  title="Delete user" />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination page={pagination.page} totalPages={pagination.totalPages} total={pagination.total} limit={LIMIT} onPageChange={setPage} />
          </>
        )}
      </div>

      <UserDetailModal user={viewUser} open={!!viewUser} onClose={() => setViewUser(null)} onEdit={setEditUser} />
      <EditUserModal   user={editUser} open={!!editUser} onClose={() => setEditUser(null)} onSuccess={fetchUsers} />
      <ConfirmDialog
        open={!!deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={handleDelete}
        loading={deleteLoading} danger title="Delete User?"
        message={`Permanently delete ${deleteTarget?.name}'s record? This cannot be undone.`}
        confirmLabel="Delete"
      />
    </div>
  )
}
