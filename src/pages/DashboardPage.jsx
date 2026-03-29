import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Users, ShieldCheck, UserX, ArrowRight, Activity, Star, Heart, Bell, UsersRound } from 'lucide-react'
import { adminAPI, horoscopeAPI, notificationAPI, usersAPI } from '../api'
import { useAuth } from '../context/AuthContext'
import Badge from '../components/common/Badge'
import Spinner from '../components/common/Spinner'

function StatCard({ icon: Icon, label, value, sub, color, loading, to }) {
  const colors = {
    blue:   { iconBg: 'rgba(58,94,255,0.12)',  iconColor: '#5e84ff', border: 'rgba(58,94,255,0.20)' },
    green:  { iconBg: 'rgba(16,185,129,0.12)', iconColor: '#34d399', border: 'rgba(16,185,129,0.20)' },
    red:    { iconBg: 'rgba(244,63,94,0.12)',  iconColor: '#fb7185', border: 'rgba(244,63,94,0.20)' },
    amber:  { iconBg: 'rgba(251,191,36,0.12)', iconColor: '#fbbf24', border: 'rgba(251,191,36,0.20)' },
    purple: { iconBg: 'rgba(168,85,247,0.12)', iconColor: '#c084fc', border: 'rgba(168,85,247,0.20)' },
  }
  const c = colors[color] || colors.blue

  const inner = (
    <div
      className="glass-card p-5 h-full transition-all duration-200"
      style={{ borderColor: c.border }}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: c.iconBg }}>
          <Icon size={20} style={{ color: c.iconColor }} />
        </div>
        {to && <ArrowRight size={14} style={{ color: 'var(--text-faint)' }} />}
      </div>
      {loading
        ? <div className="h-8 w-16 rounded animate-pulse" style={{ background: 'var(--bg-surface-3)' }} />
        : <p className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>{value ?? '—'}</p>
      }
      <p className="text-sm font-medium mt-0.5" style={{ color: 'var(--text-muted)' }}>{label}</p>
      {sub && <p className="text-xs mt-1" style={{ color: 'var(--text-faint)' }}>{sub}</p>}
    </div>
  )
  return to ? <Link to={to} className="block">{inner}</Link> : inner
}

function RoleBadge({ role }) {
  const map = { superadmin: 'red', admin: 'blue', editor: 'amber' }
  return <Badge variant={map[role] || 'gray'} className="capitalize">{role}</Badge>
}

export default function DashboardPage() {
  const { admin, isSuperAdmin } = useAuth()
  const [stats, setStats] = useState(null)
  const [recentAdmins, setRecentAdmins] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const promises = [
          horoscopeAPI.getToday(),
          notificationAPI.getTypes(),
          usersAPI.getAll({ limit: 1 }),
        ]
        if (isSuperAdmin) {
          promises.push(adminAPI.listAdmins({ limit: 5 }))
          promises.push(adminAPI.listAdmins({ isActive: true, limit: 1 }))
          promises.push(adminAPI.listAdmins({ isActive: false, limit: 1 }))
        }
        const [horoRes, notifRes, usersRes, adminsRes, activeRes, inactiveRes] = await Promise.allSettled(promises)
        setStats({
          horoscopeCount: horoRes.value?.data?.total ?? 0,
          notifTypes:     notifRes.value?.data?.data?.length ?? 0,
          totalUsers:     usersRes.value?.data?.pagination?.total ?? 0,
          totalAdmins:    adminsRes?.value?.data?.pagination?.total,
          activeAdmins:   activeRes?.value?.data?.pagination?.total,
          inactiveAdmins: inactiveRes?.value?.data?.pagination?.total,
        })
        if (adminsRes?.value) setRecentAdmins(adminsRes.value.data.data?.slice(0, 5) || [])
      } catch { /* silently degrade */ }
      finally { setLoading(false) }
    }
    fetchAll()
  }, [isSuperAdmin])

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  return (
    <div className="space-y-6 animate-slide-up">
      {/* Welcome banner */}
      <div className="glass-card p-6 relative overflow-hidden">
        <div
          className="absolute right-0 top-0 w-64 h-full pointer-events-none"
          style={{ background: 'radial-gradient(ellipse at right, rgba(58,94,255,0.08), transparent 70%)' }}
        />
        <div className="relative z-10">
          <p className="text-xs font-semibold uppercase tracking-wider mb-1 text-accent-500">
            {greeting}
          </p>
          <h2 className="text-xl font-bold mb-1" style={{ color: 'var(--text-primary)' }}>
            {admin?.name} 👋
          </h2>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            Logged in as{' '}
            <span className="font-medium capitalize" style={{ color: 'var(--text-secondary)' }}>{admin?.role}</span>.
            {' '}Last login:{' '}
            <span style={{ color: 'var(--text-secondary)' }}>
              {admin?.lastLoginAt ? new Date(admin.lastLoginAt).toLocaleString() : 'First login!'}
            </span>
          </p>
        </div>
      </div>

      {/* App-wide stats */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: 'var(--text-faint)' }}>
          App Overview
        </p>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard icon={UsersRound} label="App Users"         value={stats?.totalUsers}     color="blue"   loading={loading} to="/users" />
          <StatCard icon={Star}       label="Horoscope Signs"   value={`${stats?.horoscopeCount ?? '—'}/12`} color="amber" loading={loading} to="/horoscope" />
          <StatCard icon={Bell}       label="Notif. Types"      value={stats?.notifTypes}     color="green"  loading={loading} to="/notifications" />
          <StatCard icon={Heart}      label="Health Readings"   value="Rashi+Lagna"           color="purple" loading={loading} to="/health-data" sub="Multi-language" />
        </div>
      </div>

      {/* Admin stats */}
      {isSuperAdmin && (
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: 'var(--text-faint)' }}>
            Admin Accounts
          </p>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
            <StatCard icon={Users}       label="Total Admins"    value={stats?.totalAdmins}    color="blue"  loading={loading} to="/admins" />
            <StatCard icon={ShieldCheck} label="Active Admins"   value={stats?.activeAdmins}   color="green" loading={loading} />
            <StatCard icon={UserX}       label="Inactive Admins" value={stats?.inactiveAdmins} color="red"   loading={loading} />
          </div>
        </div>
      )}

      {/* Recent admins table */}
      {isSuperAdmin && (
        <div className="glass-card overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: '1px solid var(--border)' }}>
            <div>
              <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Recent Admin Accounts</h3>
              <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>Latest registrations</p>
            </div>
            <Link to="/admins" className="btn-ghost text-xs text-accent-500">
              View all <ArrowRight size={13} />
            </Link>
          </div>
          {loading ? (
            <div className="flex items-center justify-center py-12"><Spinner /></div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr>
                    <th className="table-th">Name</th>
                    <th className="table-th">Email</th>
                    <th className="table-th">Role</th>
                    <th className="table-th">Status</th>
                    <th className="table-th">Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {recentAdmins.map((a) => (
                    <tr key={a.id} className="table-row">
                      <td className="table-td">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent-500/40 to-accent-700/40 flex items-center justify-center text-xs font-bold text-accent-400 flex-shrink-0">
                            {a.name.charAt(0).toUpperCase()}
                          </div>
                          <span className="font-medium" style={{ color: 'var(--text-secondary)' }}>{a.name}</span>
                        </div>
                      </td>
                      <td className="table-td" style={{ color: 'var(--text-muted)' }}>{a.email}</td>
                      <td className="table-td"><RoleBadge role={a.role} /></td>
                      <td className="table-td">
                        <Badge variant={a.isActive ? 'green' : 'red'}>{a.isActive ? 'Active' : 'Inactive'}</Badge>
                      </td>
                      <td className="table-td text-xs" style={{ color: 'var(--text-muted)' }}>
                        {new Date(a.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Permissions panel for non-superadmin */}
      {!isSuperAdmin && (
        <div className="glass-card p-6">
          <h3 className="text-sm font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>Your Permissions</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {Object.entries(admin?.permissions || {}).map(([key, value]) => (
              <div
                key={key}
                className="flex items-center gap-3 p-3 rounded-xl transition-colors"
                style={{
                  border: value ? '1px solid rgba(16,185,129,0.22)' : '1px solid var(--border)',
                  background: value ? 'rgba(16,185,129,0.06)' : 'var(--bg-surface-2)',
                }}
              >
                <div
                  className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 text-xs"
                  style={{
                    background: value ? 'rgba(16,185,129,0.2)' : 'var(--bg-surface-3)',
                    color: value ? '#10b981' : 'var(--text-faint)',
                  }}
                >
                  {value ? '✓' : '✗'}
                </div>
                <span className="text-sm" style={{ color: value ? 'var(--text-secondary)' : 'var(--text-muted)' }}>
                  {key.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase())}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
