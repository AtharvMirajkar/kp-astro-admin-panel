import { useState, useEffect, useCallback } from 'react'
import { Navigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
  UserPlus, Search, MoreVertical, ShieldCheck,
  ShieldOff, Settings2, Users
} from 'lucide-react'
import { adminAPI } from '../api'
import { useAuth } from '../context/AuthContext'
import Badge from '../components/common/Badge'
import Spinner from '../components/common/Spinner'
import Pagination from '../components/common/Pagination'
import EmptyState from '../components/common/EmptyState'
import ConfirmDialog from '../components/common/ConfirmDialog'
import RegisterAdminModal from '../components/admins/RegisterAdminModal'
import PermissionsModal from '../components/admins/PermissionsModal'

const ROLE_BADGE = { superadmin: 'red', admin: 'blue', editor: 'amber' }
const LIMIT = 10

function ActionMenu({ admin: a, onToggle, onPermissions, currentAdminId }) {
  const [open, setOpen] = useState(false)
  const isSelf = a.id === currentAdminId

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="p-1.5 rounded-lg transition-colors"
        style={{ color: 'var(--text-muted)' }}
        onMouseEnter={e => { e.currentTarget.style.background = 'var(--bg-surface-3)'; e.currentTarget.style.color = 'var(--text-secondary)' }}
        onMouseLeave={e => { e.currentTarget.style.background = ''; e.currentTarget.style.color = 'var(--text-muted)' }}
      >
        <MoreVertical size={16} />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div
            className="absolute right-0 top-8 z-20 w-48 glass-card py-1 animate-slide-up"
            style={{ boxShadow: 'var(--shadow-modal)' }}
          >
            <button
              onClick={() => { onPermissions(a); setOpen(false) }}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-sm transition-colors"
              style={{ color: 'var(--text-secondary)' }}
              onMouseEnter={e => { e.currentTarget.style.background = 'var(--bg-surface-3)' }}
              onMouseLeave={e => { e.currentTarget.style.background = '' }}
            >
              <Settings2 size={15} className="text-accent-500" />
              Edit Permissions
            </button>
            {!isSelf && (
              <button
                onClick={() => { onToggle(a); setOpen(false) }}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-sm transition-colors"
                style={{ color: a.isActive ? '#f43f5e' : '#10b981' }}
                onMouseEnter={e => { e.currentTarget.style.background = a.isActive ? 'rgba(244,63,94,0.08)' : 'rgba(16,185,129,0.08)' }}
                onMouseLeave={e => { e.currentTarget.style.background = '' }}
              >
                {a.isActive ? <><ShieldOff size={15} /> Deactivate</> : <><ShieldCheck size={15} /> Activate</>}
              </button>
            )}
          </div>
        </>
      )}
    </div>
  )
}

export default function AdminsPage() {
  const { admin: currentAdmin, isSuperAdmin } = useAuth()
  const [admins, setAdmins] = useState([])
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 })
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [page, setPage] = useState(1)
  const [registerOpen, setRegisterOpen] = useState(false)
  const [permAdmin, setPermAdmin] = useState(null)
  const [toggleTarget, setToggleTarget] = useState(null)
  const [toggleLoading, setToggleLoading] = useState(false)

  if (!isSuperAdmin) return <Navigate to="/dashboard" replace />

  const fetchAdmins = useCallback(async () => {
    setLoading(true)
    try {
      const params = { page, limit: LIMIT }
      if (roleFilter) params.role = roleFilter
      if (statusFilter !== '') params.isActive = statusFilter
      const { data } = await adminAPI.listAdmins(params)
      setAdmins(data.data)
      setPagination(data.pagination)
    } catch { toast.error('Failed to load admins') }
    finally { setLoading(false) }
  }, [page, roleFilter, statusFilter])

  useEffect(() => { fetchAdmins() }, [fetchAdmins])

  const handleToggle = async () => {
    if (!toggleTarget) return
    setToggleLoading(true)
    try {
      await adminAPI.toggleStatus(toggleTarget.id)
      toast.success(`Admin ${toggleTarget.isActive ? 'deactivated' : 'activated'}`)
      setToggleTarget(null)
      fetchAdmins()
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update status')
    } finally { setToggleLoading(false) }
  }

  const filtered = search
    ? admins.filter(a =>
        a.name.toLowerCase().includes(search.toLowerCase()) ||
        a.email.toLowerCase().includes(search.toLowerCase())
      )
    : admins

  return (
    <div className="space-y-5 animate-slide-up">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
        <div>
          <h2 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>Admin Accounts</h2>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            {pagination.total} total account{pagination.total !== 1 ? 's' : ''}
          </p>
        </div>
        <button onClick={() => setRegisterOpen(true)} className="btn-primary sm:w-auto">
          <UserPlus size={16} /> New Admin
        </button>
      </div>

      {/* Filters */}
      <div className="glass-card p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
            <input
              type="text"
              placeholder="Search by name or email..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="input-field pl-10"
            />
          </div>
          <div className="flex gap-2">
            <select
              value={roleFilter}
              onChange={e => { setRoleFilter(e.target.value); setPage(1) }}
              className="input-field w-auto min-w-[120px]"
            >
              <option value="">All Roles</option>
              <option value="superadmin">Superadmin</option>
              <option value="admin">Admin</option>
              <option value="editor">Editor</option>
            </select>
            <select
              value={statusFilter}
              onChange={e => { setStatusFilter(e.target.value); setPage(1) }}
              className="input-field w-auto min-w-[120px]"
            >
              <option value="">All Status</option>
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="glass-card overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16"><Spinner size="lg" /></div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No admins found"
            description="Try adjusting your filters or create a new admin account"
            action={
              <button onClick={() => setRegisterOpen(true)} className="btn-primary">
                <UserPlus size={16} /> Create Admin
              </button>
            }
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr>
                    <th className="table-th">Admin</th>
                    <th className="table-th">Role</th>
                    <th className="table-th">Status</th>
                    <th className="table-th hidden md:table-cell">Permissions</th>
                    <th className="table-th hidden lg:table-cell">Last Login</th>
                    <th className="table-th hidden lg:table-cell">Joined</th>
                    <th className="table-th w-12"></th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(a => (
                    <tr key={a.id} className="table-row">
                      <td className="table-td">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-accent-500/25 to-accent-700/25 flex items-center justify-center text-sm font-bold text-accent-400 flex-shrink-0">
                            {a.name.charAt(0).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <p className="text-sm font-semibold truncate" style={{ color: 'var(--text-secondary)' }}>{a.name}</p>
                              {a.id === currentAdmin?.id && <Badge variant="blue" className="text-xs">You</Badge>}
                            </div>
                            <p className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>{a.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="table-td">
                        <Badge variant={ROLE_BADGE[a.role] || 'gray'} className="capitalize">{a.role}</Badge>
                      </td>
                      <td className="table-td">
                        <div className="flex items-center gap-1.5">
                          <div className="w-1.5 h-1.5 rounded-full" style={{ background: a.isActive ? '#34d399' : '#fb7185' }} />
                          <Badge variant={a.isActive ? 'green' : 'red'}>{a.isActive ? 'Active' : 'Inactive'}</Badge>
                        </div>
                      </td>
                      <td className="table-td hidden md:table-cell">
                        <div className="flex flex-wrap gap-1">
                          {Object.entries(a.permissions || {}).filter(([, v]) => v).slice(0, 2).map(([k]) => (
                            <span
                              key={k}
                              className="text-xs px-2 py-0.5 rounded-md"
                              style={{ background: 'var(--bg-surface-3)', color: 'var(--text-muted)' }}
                            >
                              {k.replace('manage', '')}
                            </span>
                          ))}
                          {Object.values(a.permissions || {}).filter(Boolean).length > 2 && (
                            <span
                              className="text-xs px-2 py-0.5 rounded-md"
                              style={{ background: 'var(--bg-surface-3)', color: 'var(--text-muted)' }}
                            >
                              +{Object.values(a.permissions || {}).filter(Boolean).length - 2}
                            </span>
                          )}
                          {a.role === 'superadmin' && (
                            <span className="text-xs px-2 py-0.5 rounded-md bg-accent-500/10 text-accent-400">All</span>
                          )}
                        </div>
                      </td>
                      <td className="table-td hidden lg:table-cell text-xs" style={{ color: 'var(--text-muted)' }}>
                        {a.lastLoginAt ? new Date(a.lastLoginAt).toLocaleDateString() : '—'}
                      </td>
                      <td className="table-td hidden lg:table-cell text-xs" style={{ color: 'var(--text-muted)' }}>
                        {new Date(a.createdAt).toLocaleDateString()}
                      </td>
                      <td className="table-td">
                        <ActionMenu
                          admin={a}
                          onToggle={setToggleTarget}
                          onPermissions={setPermAdmin}
                          currentAdminId={currentAdmin?.id}
                        />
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

      <RegisterAdminModal open={registerOpen} onClose={() => setRegisterOpen(false)} onSuccess={fetchAdmins} />
      <PermissionsModal open={!!permAdmin} onClose={() => setPermAdmin(null)} admin={permAdmin} onSuccess={fetchAdmins} />
      <ConfirmDialog
        open={!!toggleTarget}
        onClose={() => setToggleTarget(null)}
        onConfirm={handleToggle}
        loading={toggleLoading}
        danger={toggleTarget?.isActive}
        title={toggleTarget?.isActive ? 'Deactivate Admin?' : 'Activate Admin?'}
        message={`Are you sure you want to ${toggleTarget?.isActive ? 'deactivate' : 'activate'} ${toggleTarget?.name}'s account?`}
        confirmLabel={toggleTarget?.isActive ? 'Deactivate' : 'Activate'}
      />
    </div>
  )
}
