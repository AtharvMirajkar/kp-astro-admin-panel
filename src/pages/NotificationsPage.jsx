import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import {
  Bell, Send, Radio, Users, Smartphone, ChevronDown,
  CheckCircle, Zap, Star, AlertCircle, Info
} from 'lucide-react'
import { notificationAPI, usersAPI } from '../api'
import FormField from '../components/common/FormField'
import Spinner from '../components/common/Spinner'
import Badge from '../components/common/Badge'

// ── Stat Card ─────────────────────────────────────────────────────────────────
function StatCard({ icon: Icon, label, value, color }) {
  const colors = {
    blue:  'bg-accent-500/10 text-accent-400 border-accent-500/20',
    green: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    amber: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    rose:  'bg-rose-500/10 text-rose-400 border-rose-500/20',
  }
  return (
    <div className={`glass-card p-4 border ${colors[color]}`}>
      <div className="flex items-center gap-3">
        <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${colors[color]}`}>
          <Icon size={17} />
        </div>
        <div>
          <p className="text-xl font-bold text-ink-100">{value}</p>
          <p className="text-xs text-ink-500">{label}</p>
        </div>
      </div>
    </div>
  )
}

// ── Send Result Banner ────────────────────────────────────────────────────────
function ResultBanner({ result, onClose }) {
  if (!result) return null
  const ok = result.success
  return (
    <div className={`flex items-start gap-3 p-4 rounded-xl border animate-slide-up ${
      ok ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-300'
         : 'bg-rose-500/10 border-rose-500/25 text-rose-300'
    }`}>
      {ok ? <CheckCircle size={18} className="mt-0.5 flex-shrink-0" /> : <AlertCircle size={18} className="mt-0.5 flex-shrink-0" />}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold">{ok ? 'Notification sent!' : 'Send failed'}</p>
        <p className="text-xs mt-0.5 opacity-80">{result.message}</p>
        {result.data && (
          <div className="mt-2 text-xs space-y-0.5 opacity-70">
            {result.data.messageId && <p>Message ID: {result.data.messageId}</p>}
            {result.data.successCount !== undefined && (
              <p>✓ {result.data.successCount} delivered · ✗ {result.data.failureCount} failed · {result.data.totalTokens} total</p>
            )}
          </div>
        )}
      </div>
      <button onClick={onClose} className="text-xs opacity-60 hover:opacity-100">✕</button>
    </div>
  )
}

// ── Send to Device Tab ────────────────────────────────────────────────────────
function SendToDeviceTab({ types, loadingTypes }) {
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const { register, handleSubmit, watch, formState: { errors } } = useForm()
  const selectedType = watch('type')

  const onSubmit = async (values) => {
    setLoading(true); setResult(null)
    try {
      const { data } = await notificationAPI.sendToDevice({
        fcmToken: values.fcmToken,
        type: values.type,
        title: values.title || undefined,
        body: values.body || undefined,
      })
      setResult({ success: true, message: data.message, data: data.data })
    } catch (err) {
      setResult({ success: false, message: err?.response?.data?.message || 'Failed to send' })
    } finally {
      setLoading(false)
    }
  }

  const selected = types.find(t => t.type === selectedType)

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <ResultBanner result={result} onClose={() => setResult(null)} />

      <FormField label="FCM Device Token" error={errors.fcmToken?.message}>
        <input
          className={`input-field font-mono text-xs ${errors.fcmToken ? 'input-field-error' : ''}`}
          placeholder="AAAAa1b2c3:APA91bH..."
          {...register('fcmToken', { required: 'FCM token is required' })}
        />
      </FormField>

      <FormField label="Notification Type" error={errors.type?.message}>
        <select className={`input-field ${errors.type ? 'input-field-error' : ''}`}
          {...register('type', { required: 'Notification type is required' })}>
          <option value="">Select type...</option>
          {loadingTypes ? <option disabled>Loading...</option>
            : types.map(t => <option key={t.type} value={t.type}>{t.key.replace(/_/g, ' ')}</option>)}
        </select>
      </FormField>

      {selected && (
        <div className="p-3 bg-ink-900/50 rounded-xl border border-ink-800 text-xs space-y-1.5">
          <p className="text-ink-500 font-medium">Default template preview</p>
          <p className="text-ink-300"><span className="text-ink-500">Title:</span> {selected.defaultTitle}</p>
          <p className="text-ink-300"><span className="text-ink-500">Body:</span> {selected.defaultBody}</p>
          <p className="text-ink-600">Screen: {selected.screen}</p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4">
        <FormField label="Custom Title (optional)">
          <input className="input-field" placeholder="Override default title..." {...register('title')} />
        </FormField>
        <FormField label="Custom Body (optional)">
          <textarea className="input-field resize-none" rows={2} placeholder="Override default body..." {...register('body')} />
        </FormField>
      </div>

      <button type="submit" className="btn-primary w-full" disabled={loading}>
        {loading ? <><Spinner size="sm" /> Sending...</> : <><Send size={15} /> Send to Device</>}
      </button>
    </form>
  )
}

// ── Send to User Tab ──────────────────────────────────────────────────────────
function SendToUserTab({ types, loadingTypes }) {
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [users, setUsers] = useState([])
  const [usersLoading, setUsersLoading] = useState(false)
  const [search, setSearch] = useState('')
  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm()
  const selectedUserId = watch('userId')
  const selectedType = watch('type')

  useEffect(() => {
    const fetchUsers = async () => {
      setUsersLoading(true)
      try {
        const { data } = await usersAPI.getAll({ limit: 200 })
        setUsers(data.data || [])
      } catch { setUsers([]) }
      finally { setUsersLoading(false) }
    }
    fetchUsers()
  }, [])

  const filteredUsers = users.filter(u =>
    u.name?.toLowerCase().includes(search.toLowerCase()) ||
    u.deviceId?.toLowerCase().includes(search.toLowerCase())
  )

  const onSubmit = async (values) => {
    setLoading(true); setResult(null)
    try {
      const { data } = await notificationAPI.sendToUser({
        userId: values.userId,
        type: values.type,
        title: values.title || undefined,
        body: values.body || undefined,
      })
      setResult({ success: true, message: data.message, data: data.data })
    } catch (err) {
      setResult({ success: false, message: err?.response?.data?.message || 'Failed to send' })
    } finally {
      setLoading(false)
    }
  }

  const selectedUser = users.find(u => u._id === selectedUserId)

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <ResultBanner result={result} onClose={() => setResult(null)} />

      <FormField label="Select User" error={errors.userId?.message}>
        <div className="space-y-2">
          <input
            className="input-field"
            placeholder="Search users by name or device ID..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <div className="max-h-44 overflow-y-auto rounded-xl border border-ink-800 bg-ink-900/50">
            {usersLoading ? (
              <div className="flex justify-center py-4"><Spinner size="sm" /></div>
            ) : filteredUsers.length === 0 ? (
              <p className="text-xs text-ink-500 text-center py-4">No users found</p>
            ) : filteredUsers.map(u => (
              <label key={u._id} className={`flex items-center gap-3 px-3 py-2.5 cursor-pointer hover:bg-ink-800/60 transition-colors border-b border-ink-800/40 last:border-0 ${selectedUserId === u._id ? 'bg-accent-500/10' : ''}`}>
                <input type="radio" value={u._id} className="text-accent-500"
                  {...register('userId', { required: 'Please select a user' })} />
                <div className="min-w-0">
                  <p className="text-sm text-ink-200 font-medium truncate">{u.name}</p>
                  <p className="text-xs text-ink-500 truncate">{u.deviceId}</p>
                </div>
                {u.fcmToken ? <Badge variant="green" className="flex-shrink-0 text-xs">FCM ✓</Badge>
                  : <Badge variant="red" className="flex-shrink-0 text-xs">No FCM</Badge>}
              </label>
            ))}
          </div>
        </div>
      </FormField>

      {selectedUser && (
        <div className="p-3 bg-ink-900/50 rounded-xl border border-ink-800 flex items-center gap-2.5 text-xs">
          <div className="w-8 h-8 rounded-lg bg-accent-500/20 flex items-center justify-center font-bold text-accent-300">
            {selectedUser.name?.charAt(0)?.toUpperCase()}
          </div>
          <div>
            <p className="text-ink-200 font-medium">{selectedUser.name}</p>
            <p className="text-ink-500">{selectedUser.gender} · {selectedUser.placeOfBirth}</p>
          </div>
        </div>
      )}

      <FormField label="Notification Type" error={errors.type?.message}>
        <select className={`input-field ${errors.type ? 'input-field-error' : ''}`}
          {...register('type', { required: 'Notification type is required' })}>
          <option value="">Select type...</option>
          {types.map(t => <option key={t.type} value={t.type}>{t.key.replace(/_/g, ' ')}</option>)}
        </select>
      </FormField>

      <div className="grid grid-cols-1 gap-4">
        <FormField label="Custom Title (optional)">
          <input className="input-field" placeholder="Override default title..." {...register('title')} />
        </FormField>
        <FormField label="Custom Body (optional)">
          <textarea className="input-field resize-none" rows={2} placeholder="User name will be prepended automatically..." {...register('body')} />
        </FormField>
      </div>

      <button type="submit" className="btn-primary w-full" disabled={loading}>
        {loading ? <><Spinner size="sm" /> Sending...</> : <><Users size={15} /> Send to User</>}
      </button>
    </form>
  )
}

// ── Broadcast Tab ─────────────────────────────────────────────────────────────
function BroadcastTab({ types, loadingTypes }) {
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [confirmed, setConfirmed] = useState(false)
  const { register, handleSubmit, watch, formState: { errors } } = useForm()
  const selectedType = watch('type')
  const selected = types.find(t => t.type === selectedType)

  const onSubmit = async (values) => {
    if (!confirmed) { setConfirmed(true); return }
    setLoading(true); setResult(null)
    try {
      const { data } = await notificationAPI.broadcast({
        type: values.type,
        title: values.title || undefined,
        body: values.body || undefined,
      })
      setResult({ success: true, message: data.message, data: data.data })
      setConfirmed(false)
    } catch (err) {
      setResult({ success: false, message: err?.response?.data?.message || 'Broadcast failed' })
      setConfirmed(false)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="p-3 bg-amber-500/5 border border-amber-500/20 rounded-xl flex items-start gap-2 text-xs text-amber-300">
        <Info size={15} className="mt-0.5 flex-shrink-0" />
        <p>Broadcast sends to <strong>all registered devices</strong> at once. This action is irreversible. Use with caution.</p>
      </div>

      <ResultBanner result={result} onClose={() => setResult(null)} />

      <FormField label="Notification Type" error={errors.type?.message}>
        <select className={`input-field ${errors.type ? 'input-field-error' : ''}`}
          {...register('type', { required: 'Notification type is required' })}>
          <option value="">Select type...</option>
          {types.map(t => <option key={t.type} value={t.type}>{t.key.replace(/_/g, ' ')}</option>)}
        </select>
      </FormField>

      {selected && (
        <div className="p-3 bg-ink-900/50 rounded-xl border border-ink-800 text-xs space-y-1.5">
          <p className="text-ink-300"><span className="text-ink-500">Title:</span> {selected.defaultTitle}</p>
          <p className="text-ink-300"><span className="text-ink-500">Body:</span> {selected.defaultBody}</p>
        </div>
      )}

      <FormField label="Custom Title (optional)">
        <input className="input-field" placeholder="Override default title..." {...register('title')} />
      </FormField>
      <FormField label="Custom Body (optional)">
        <textarea className="input-field resize-none" rows={2} placeholder="Override default body..." {...register('body')} />
      </FormField>

      {confirmed ? (
        <div className="space-y-2">
          <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-sm text-rose-300 text-center font-medium">
            ⚠ Are you sure? This will send to ALL users.
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={() => setConfirmed(false)} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" className="btn-danger flex-1" disabled={loading}>
              {loading ? <><Spinner size="sm" /> Sending...</> : 'Yes, Broadcast Now'}
            </button>
          </div>
        </div>
      ) : (
        <button type="submit" className="btn-primary w-full" disabled={loading}>
          <Radio size={15} /> Broadcast to All Users
        </button>
      )}
    </form>
  )
}

// ── Daily Horoscope Tab ───────────────────────────────────────────────────────
function DailyHoroscopeTab() {
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [confirmed, setConfirmed] = useState(false)

  const handleSend = async () => {
    if (!confirmed) { setConfirmed(true); return }
    setLoading(true); setResult(null)
    try {
      const { data } = await notificationAPI.sendDailyHoroscope()
      setResult({ success: true, message: data.message, data: data.data })
      setConfirmed(false)
    } catch (err) {
      setResult({ success: false, message: err?.response?.data?.message || 'Failed to send' })
      setConfirmed(false)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="p-5 bg-ink-900/50 rounded-xl border border-ink-800 text-center">
        <div className="w-14 h-14 rounded-2xl bg-accent-500/10 flex items-center justify-center mx-auto mb-3">
          <Star size={24} className="text-accent-400" />
        </div>
        <h3 className="text-base font-semibold text-ink-100 mb-1">Daily Horoscope Push</h3>
        <p className="text-sm text-ink-500 max-w-xs mx-auto mb-4">
          Sends today's horoscope notification to every registered user. Usually triggered automatically at 6 AM IST via cron job.
        </p>
        <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-ink-800 rounded-lg text-xs text-ink-400 mb-4">
          <span>🌟 Your Daily Horoscope is Ready</span>
        </div>
        <p className="text-xs text-ink-600">Discover what the stars have in store for you today.</p>
      </div>

      <ResultBanner result={result} onClose={() => setResult(null)} />

      {confirmed ? (
        <div className="space-y-2">
          <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl text-sm text-amber-300 text-center font-medium">
            ⚠ This will send to all users with FCM tokens.
          </div>
          <div className="flex gap-2">
            <button onClick={() => setConfirmed(false)} className="btn-secondary flex-1">Cancel</button>
            <button onClick={handleSend} className="btn-primary flex-1" disabled={loading}>
              {loading ? <><Spinner size="sm" /> Sending...</> : 'Yes, Send Now'}
            </button>
          </div>
        </div>
      ) : (
        <button onClick={handleSend} className="btn-primary w-full" disabled={loading}>
          <Zap size={15} /> Send Daily Horoscope to All
        </button>
      )}
    </div>
  )
}

// ── Main Page ─────────────────────────────────────────────────────────────────
const TABS = [
  { id: 'device', label: 'To Device', icon: Smartphone },
  { id: 'user', label: 'To User', icon: Users },
  { id: 'broadcast', label: 'Broadcast', icon: Radio },
  { id: 'daily', label: 'Daily Horoscope', icon: Star },
]

export default function NotificationsPage() {
  const [tab, setTab] = useState('device')
  const [types, setTypes] = useState([])
  const [loadingTypes, setLoadingTypes] = useState(true)

  useEffect(() => {
    notificationAPI.getTypes()
      .then(({ data }) => setTypes(data.data || []))
      .catch(() => toast.error('Could not load notification types'))
      .finally(() => setLoadingTypes(false))
  }, [])

  return (
    <div className="space-y-5 animate-slide-up max-w-2xl mx-auto">
      {/* Header stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatCard icon={Bell}       label="Types Available" value={types.length || '—'} color="blue" />
        <StatCard icon={Smartphone} label="Send to Device"  value="FCM"   color="green" />
        <StatCard icon={Users}      label="Send to User"    value="1:1"   color="amber" />
        <StatCard icon={Radio}      label="Broadcast"       value="All"   color="rose" />
      </div>

      {/* Tabs + Form */}
      <div className="glass-card overflow-hidden">
        {/* Tab bar */}
        <div className="flex border-b border-ink-800/60 overflow-x-auto">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`flex items-center gap-2 px-4 py-3 text-sm font-medium whitespace-nowrap transition-colors border-b-2 flex-shrink-0 ${
                tab === id
                  ? 'text-accent-400 border-accent-500 bg-accent-500/5'
                  : 'text-ink-400 border-transparent hover:text-ink-200 hover:bg-ink-800/40'
              }`}
            >
              <Icon size={15} /> {label}
            </button>
          ))}
        </div>

        {/* Tab content */}
        <div className="p-5">
          {tab === 'device'    && <SendToDeviceTab    types={types} loadingTypes={loadingTypes} />}
          {tab === 'user'      && <SendToUserTab      types={types} loadingTypes={loadingTypes} />}
          {tab === 'broadcast' && <BroadcastTab       types={types} loadingTypes={loadingTypes} />}
          {tab === 'daily'     && <DailyHoroscopeTab />}
        </div>
      </div>

      {/* Types reference */}
      {!loadingTypes && types.length > 0 && (
        <div className="glass-card overflow-hidden">
          <div className="px-5 py-3.5 border-b border-ink-800/60">
            <h3 className="text-sm font-semibold text-ink-100">Notification Types Reference</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-ink-900/50">
                <tr>
                  <th className="table-th">Type Key</th>
                  <th className="table-th">Default Title</th>
                  <th className="table-th">Screen</th>
                </tr>
              </thead>
              <tbody>
                {types.map(t => (
                  <tr key={t.type} className="table-row">
                    <td className="table-td font-mono text-xs text-accent-400">{t.type}</td>
                    <td className="table-td text-xs">{t.defaultTitle || '—'}</td>
                    <td className="table-td text-xs text-ink-500">{t.screen}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
