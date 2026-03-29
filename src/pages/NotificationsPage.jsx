import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { Bell, Send, Radio, Users, Smartphone, CheckCircle, AlertCircle, Info, Zap, Star } from 'lucide-react'
import { notificationAPI, usersAPI } from '../api'
import FormField from '../components/common/FormField'
import Spinner from '../components/common/Spinner'
import Badge from '../components/common/Badge'

// ── Shared helpers ────────────────────────────────────────────────────────────
function StatCard({ icon: Icon, label, value, color }) {
  const colors = {
    blue:  { bg: 'rgba(58,94,255,0.10)',  icon: '#5e84ff', border: 'rgba(58,94,255,0.20)' },
    green: { bg: 'rgba(16,185,129,0.10)', icon: '#34d399', border: 'rgba(16,185,129,0.20)' },
    amber: { bg: 'rgba(251,191,36,0.10)', icon: '#fbbf24', border: 'rgba(251,191,36,0.20)' },
    rose:  { bg: 'rgba(244,63,94,0.10)',  icon: '#fb7185', border: 'rgba(244,63,94,0.20)' },
  }
  const c = colors[color] || colors.blue
  return (
    <div className="glass-card p-4" style={{ borderColor: c.border }}>
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: c.bg }}>
          <Icon size={17} style={{ color: c.icon }} />
        </div>
        <div>
          <p className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>{value}</p>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{label}</p>
        </div>
      </div>
    </div>
  )
}

function ResultBanner({ result, onClose }) {
  if (!result) return null
  const ok = result.success
  return (
    <div className="flex items-start gap-3 p-4 rounded-xl animate-slide-up"
      style={{
        background: ok ? 'rgba(16,185,129,0.08)' : 'rgba(244,63,94,0.08)',
        border: `1px solid ${ok ? 'rgba(16,185,129,0.25)' : 'rgba(244,63,94,0.25)'}`,
        color: ok ? '#34d399' : '#fb7185',
      }}>
      {ok ? <CheckCircle size={18} className="mt-0.5 flex-shrink-0" /> : <AlertCircle size={18} className="mt-0.5 flex-shrink-0" />}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold">{ok ? 'Notification sent!' : 'Send failed'}</p>
        <p className="text-xs mt-0.5 opacity-80">{result.message}</p>
        {result.data?.messageId && <p className="text-xs mt-1 opacity-60">Message ID: {result.data.messageId}</p>}
        {result.data?.successCount !== undefined && (
          <p className="text-xs mt-1 opacity-60">
            ✓ {result.data.successCount} delivered · ✗ {result.data.failureCount} failed · {result.data.totalTokens} total
          </p>
        )}
      </div>
      <button onClick={onClose} className="text-xs opacity-50 hover:opacity-100 flex-shrink-0">✕</button>
    </div>
  )
}

function TemplatePreview({ selected }) {
  if (!selected) return null
  return (
    <div className="p-3 rounded-xl text-xs space-y-1.5"
      style={{ background: 'var(--bg-surface-2)', border: '1px solid var(--border)' }}>
      <p className="font-semibold" style={{ color: 'var(--text-muted)' }}>Default template</p>
      <p style={{ color: 'var(--text-secondary)' }}>
        <span style={{ color: 'var(--text-muted)' }}>Title: </span>{selected.defaultTitle}
      </p>
      <p style={{ color: 'var(--text-secondary)' }}>
        <span style={{ color: 'var(--text-muted)' }}>Body: </span>{selected.defaultBody}
      </p>
      <p style={{ color: 'var(--text-faint)' }}>Screen: {selected.screen}</p>
    </div>
  )
}

// ── Tab: Send to Device ───────────────────────────────────────────────────────
function SendToDeviceTab({ types }) {
  const [loading, setLoading] = useState(false)
  const [result, setResult]   = useState(null)
  const { register, handleSubmit, watch, formState: { errors } } = useForm()
  const selected = types.find(t => t.type === watch('type'))

  const onSubmit = async (values) => {
    setLoading(true); setResult(null)
    try {
      const { data } = await notificationAPI.sendToDevice({
        fcmToken: values.fcmToken, type: values.type,
        title: values.title || undefined, body: values.body || undefined,
      })
      setResult({ success: true, message: data.message, data: data.data })
    } catch (err) { setResult({ success: false, message: err?.response?.data?.message || 'Failed to send' }) }
    finally { setLoading(false) }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <ResultBanner result={result} onClose={() => setResult(null)} />
      <FormField label="FCM Device Token" error={errors.fcmToken?.message}>
        <input className={`input-field font-mono text-xs ${errors.fcmToken ? 'input-field-error' : ''}`}
          placeholder="AAAAa1b2c3:APA91bH…"
          {...register('fcmToken', { required: 'FCM token is required' })} />
      </FormField>
      <FormField label="Notification Type" error={errors.type?.message}>
        <select className={`input-field ${errors.type ? 'input-field-error' : ''}`}
          {...register('type', { required: 'Type is required' })}>
          <option value="">Select type…</option>
          {types.map(t => <option key={t.type} value={t.type}>{t.key.replace(/_/g, ' ')}</option>)}
        </select>
      </FormField>
      <TemplatePreview selected={selected} />
      <FormField label="Custom Title (optional)">
        <input className="input-field" placeholder="Override default title…" {...register('title')} />
      </FormField>
      <FormField label="Custom Body (optional)">
        <textarea className="input-field resize-none" rows={2} placeholder="Override default body…" {...register('body')} />
      </FormField>
      <button type="submit" className="btn-primary w-full" disabled={loading}>
        {loading ? <><Spinner size="sm" /> Sending…</> : <><Send size={15} /> Send to Device</>}
      </button>
    </form>
  )
}

// ── Tab: Send to User ─────────────────────────────────────────────────────────
function SendToUserTab({ types }) {
  const [loading, setLoading]       = useState(false)
  const [result, setResult]         = useState(null)
  const [appUsers, setAppUsers]     = useState([])
  const [usersLoading, setUsersLoading] = useState(false)
  const [search, setSearch]         = useState('')
  const { register, handleSubmit, watch, formState: { errors } } = useForm()
  const selectedUserId = watch('userId')
  const selected = types.find(t => t.type === watch('type'))

  useEffect(() => {
    setUsersLoading(true)
    usersAPI.getAll({ limit: 200 })
      .then(({ data }) => setAppUsers(data.data || []))
      .catch(() => {})
      .finally(() => setUsersLoading(false))
  }, [])

  const filteredUsers = appUsers.filter(u =>
    u.name?.toLowerCase().includes(search.toLowerCase()) ||
    u.deviceId?.toLowerCase().includes(search.toLowerCase()))

  const onSubmit = async (values) => {
    setLoading(true); setResult(null)
    try {
      const { data } = await notificationAPI.sendToUser({
        userId: values.userId, type: values.type,
        title: values.title || undefined, body: values.body || undefined,
      })
      setResult({ success: true, message: data.message, data: data.data })
    } catch (err) { setResult({ success: false, message: err?.response?.data?.message || 'Failed to send' }) }
    finally { setLoading(false) }
  }

  const selectedUser = appUsers.find(u => u._id === selectedUserId)

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <ResultBanner result={result} onClose={() => setResult(null)} />
      <FormField label="Select User" error={errors.userId?.message}>
        <div className="space-y-2">
          <input className="input-field" placeholder="Search users by name or device ID…"
            value={search} onChange={e => setSearch(e.target.value)} />
          <div className="max-h-44 overflow-y-auto rounded-xl" style={{ border: '1px solid var(--border)', background: 'var(--bg-surface-2)' }}>
            {usersLoading ? (
              <div className="flex justify-center py-4"><Spinner size="sm" /></div>
            ) : filteredUsers.length === 0 ? (
              <p className="text-xs text-center py-4" style={{ color: 'var(--text-muted)' }}>No users found</p>
            ) : filteredUsers.map(u => (
              <label key={u._id}
                className="flex items-center gap-3 px-3 py-2.5 cursor-pointer transition-colors"
                style={{
                  borderBottom: '1px solid var(--border)',
                  background: selectedUserId === u._id ? 'rgba(58,94,255,0.08)' : undefined,
                }}
                onMouseEnter={e => { if (selectedUserId !== u._id) e.currentTarget.style.background = 'var(--bg-surface-3)' }}
                onMouseLeave={e => { if (selectedUserId !== u._id) e.currentTarget.style.background = '' }}>
                <input type="radio" value={u._id} className="text-accent-500 flex-shrink-0"
                  {...register('userId', { required: 'Please select a user' })} />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium truncate" style={{ color: 'var(--text-secondary)' }}>{u.name}</p>
                  <p className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>{u.deviceId}</p>
                </div>
                <Badge variant={u.fcmToken ? 'green' : 'red'} className="flex-shrink-0 text-xs">
                  {u.fcmToken ? 'FCM ✓' : 'No FCM'}
                </Badge>
              </label>
            ))}
          </div>
        </div>
      </FormField>

      {selectedUser && (
        <div className="flex items-center gap-2.5 p-3 rounded-xl text-xs"
          style={{ background: 'var(--bg-surface-2)', border: '1px solid var(--border)' }}>
          <div className="w-8 h-8 rounded-lg bg-accent-500/20 flex items-center justify-center font-bold text-accent-400 flex-shrink-0">
            {selectedUser.name?.charAt(0)?.toUpperCase()}
          </div>
          <div>
            <p className="font-medium" style={{ color: 'var(--text-secondary)' }}>{selectedUser.name}</p>
            <p style={{ color: 'var(--text-muted)' }}>{selectedUser.gender} · {selectedUser.placeOfBirth}</p>
          </div>
        </div>
      )}

      <FormField label="Notification Type" error={errors.type?.message}>
        <select className={`input-field ${errors.type ? 'input-field-error' : ''}`}
          {...register('type', { required: 'Type is required' })}>
          <option value="">Select type…</option>
          {types.map(t => <option key={t.type} value={t.type}>{t.key.replace(/_/g, ' ')}</option>)}
        </select>
      </FormField>
      <TemplatePreview selected={selected} />
      <FormField label="Custom Title (optional)">
        <input className="input-field" placeholder="Override default title…" {...register('title')} />
      </FormField>
      <FormField label="Custom Body (optional)">
        <textarea className="input-field resize-none" rows={2}
          placeholder="User name will be prepended automatically…" {...register('body')} />
      </FormField>
      <button type="submit" className="btn-primary w-full" disabled={loading}>
        {loading ? <><Spinner size="sm" /> Sending…</> : <><Users size={15} /> Send to User</>}
      </button>
    </form>
  )
}

// ── Tab: Broadcast ────────────────────────────────────────────────────────────
function BroadcastTab({ types }) {
  const [loading, setLoading]   = useState(false)
  const [result, setResult]     = useState(null)
  const [confirmed, setConfirmed] = useState(false)
  const { register, handleSubmit, watch, formState: { errors } } = useForm()
  const selected = types.find(t => t.type === watch('type'))

  const onSubmit = async (values) => {
    if (!confirmed) { setConfirmed(true); return }
    setLoading(true); setResult(null)
    try {
      const { data } = await notificationAPI.broadcast({
        type: values.type, title: values.title || undefined, body: values.body || undefined,
      })
      setResult({ success: true, message: data.message, data: data.data })
      setConfirmed(false)
    } catch (err) {
      setResult({ success: false, message: err?.response?.data?.message || 'Broadcast failed' })
      setConfirmed(false)
    } finally { setLoading(false) }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="flex items-start gap-2.5 p-3 rounded-xl text-xs"
        style={{ background: 'rgba(251,191,36,0.07)', border: '1px solid rgba(251,191,36,0.22)', color: '#fbbf24' }}>
        <Info size={15} className="mt-0.5 flex-shrink-0" />
        <p>Broadcast sends to <strong>all registered devices</strong> at once. This action cannot be undone.</p>
      </div>
      <ResultBanner result={result} onClose={() => setResult(null)} />
      <FormField label="Notification Type" error={errors.type?.message}>
        <select className={`input-field ${errors.type ? 'input-field-error' : ''}`}
          {...register('type', { required: 'Type is required' })}>
          <option value="">Select type…</option>
          {types.map(t => <option key={t.type} value={t.type}>{t.key.replace(/_/g, ' ')}</option>)}
        </select>
      </FormField>
      <TemplatePreview selected={selected} />
      <FormField label="Custom Title (optional)">
        <input className="input-field" placeholder="Override default title…" {...register('title')} />
      </FormField>
      <FormField label="Custom Body (optional)">
        <textarea className="input-field resize-none" rows={2} {...register('body')} />
      </FormField>
      {confirmed ? (
        <div className="space-y-2">
          <div className="p-3 rounded-xl text-sm text-center font-medium"
            style={{ background: 'rgba(244,63,94,0.08)', border: '1px solid rgba(244,63,94,0.25)', color: '#fb7185' }}>
            ⚠ This will send to ALL users. Are you sure?
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={() => setConfirmed(false)} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" className="btn-danger flex-1" disabled={loading}>
              {loading ? <><Spinner size="sm" /> Sending…</> : 'Yes, Broadcast Now'}
            </button>
          </div>
        </div>
      ) : (
        <button type="submit" className="btn-primary w-full">
          <Radio size={15} /> Broadcast to All Users
        </button>
      )}
    </form>
  )
}

// ── Tab: Daily Horoscope ──────────────────────────────────────────────────────
function DailyHoroscopeTab() {
  const [loading, setLoading]   = useState(false)
  const [result, setResult]     = useState(null)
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
    } finally { setLoading(false) }
  }

  return (
    <div className="space-y-4">
      <div className="p-5 rounded-xl text-center" style={{ background: 'var(--bg-surface-2)', border: '1px solid var(--border)' }}>
        <div className="w-14 h-14 rounded-2xl bg-accent-500/10 flex items-center justify-center mx-auto mb-3">
          <Star size={24} className="text-accent-500" />
        </div>
        <h3 className="text-base font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>Daily Horoscope Push</h3>
        <p className="text-sm max-w-xs mx-auto mb-4" style={{ color: 'var(--text-muted)' }}>
          Sends today's horoscope notification to every registered user. Usually triggered automatically at 6 AM IST.
        </p>
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs mb-2"
          style={{ background: 'var(--bg-surface-3)', color: 'var(--text-secondary)' }}>
          🌟 Your Daily Horoscope is Ready
        </div>
        <p className="text-xs" style={{ color: 'var(--text-faint)' }}>Discover what the stars have in store for you today.</p>
      </div>
      <ResultBanner result={result} onClose={() => setResult(null)} />
      {confirmed ? (
        <div className="space-y-2">
          <div className="p-3 rounded-xl text-sm text-center font-medium"
            style={{ background: 'rgba(251,191,36,0.08)', border: '1px solid rgba(251,191,36,0.25)', color: '#fbbf24' }}>
            ⚠ This will send to all users with FCM tokens.
          </div>
          <div className="flex gap-2">
            <button onClick={() => setConfirmed(false)} className="btn-secondary flex-1">Cancel</button>
            <button onClick={handleSend} className="btn-primary flex-1" disabled={loading}>
              {loading ? <><Spinner size="sm" /> Sending…</> : 'Yes, Send Now'}
            </button>
          </div>
        </div>
      ) : (
        <button onClick={handleSend} className="btn-primary w-full">
          <Zap size={15} /> Send Daily Horoscope to All
        </button>
      )}
    </div>
  )
}

// ── Tab bar ───────────────────────────────────────────────────────────────────
const TABS = [
  { id: 'device',    label: 'To Device',       icon: Smartphone },
  { id: 'user',      label: 'To User',         icon: Users },
  { id: 'broadcast', label: 'Broadcast',       icon: Radio },
  { id: 'daily',     label: 'Daily Horoscope', icon: Star },
]

export default function NotificationsPage() {
  const [tab, setTab]       = useState('device')
  const [types, setTypes]   = useState([])
  const [typesLoading, setTypesLoading] = useState(true)

  useEffect(() => {
    notificationAPI.getTypes()
      .then(({ data }) => setTypes(data.data || []))
      .catch(() => toast.error('Could not load notification types'))
      .finally(() => setTypesLoading(false))
  }, [])

  return (
    <div className="space-y-5 animate-slide-up max-w-2xl mx-auto">
      {/* Stats row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatCard icon={Bell}       label="Types Available" value={typesLoading ? '…' : types.length} color="blue" />
        <StatCard icon={Smartphone} label="Send to Device"  value="FCM"   color="green" />
        <StatCard icon={Users}      label="Send to User"    value="1:1"   color="amber" />
        <StatCard icon={Radio}      label="Broadcast"       value="All"   color="rose"  />
      </div>

      {/* Tab card */}
      <div className="glass-card overflow-hidden">
        {/* Tab bar */}
        <div className="flex overflow-x-auto" style={{ borderBottom: '1px solid var(--border)' }}>
          {TABS.map(({ id, label, icon: Icon }) => (
            <button key={id} onClick={() => setTab(id)}
              className="flex items-center gap-2 px-4 py-3 text-sm font-medium whitespace-nowrap transition-all duration-150 border-b-2 flex-shrink-0"
              style={{
                color: tab === id ? '#3a5eff' : 'var(--text-muted)',
                borderBottomColor: tab === id ? '#3a5eff' : 'transparent',
                background: tab === id ? 'rgba(58,94,255,0.05)' : 'transparent',
              }}>
              <Icon size={15} /> {label}
            </button>
          ))}
        </div>
        <div className="p-5">
          {typesLoading ? (
            <div className="flex justify-center py-8"><Spinner /></div>
          ) : (
            <>
              {tab === 'device'    && <SendToDeviceTab    types={types} />}
              {tab === 'user'      && <SendToUserTab      types={types} />}
              {tab === 'broadcast' && <BroadcastTab       types={types} />}
              {tab === 'daily'     && <DailyHoroscopeTab />}
            </>
          )}
        </div>
      </div>

      {/* Types reference table */}
      {!typesLoading && types.length > 0 && (
        <div className="glass-card overflow-hidden">
          <div className="px-5 py-3.5" style={{ borderBottom: '1px solid var(--border)' }}>
            <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Notification Types Reference</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead><tr>
                <th className="table-th">Type Key</th>
                <th className="table-th">Default Title</th>
                <th className="table-th">Screen</th>
              </tr></thead>
              <tbody>
                {types.map(t => (
                  <tr key={t.type} className="table-row">
                    <td className="table-td font-mono text-xs text-accent-500">{t.type}</td>
                    <td className="table-td text-xs">{t.defaultTitle || '—'}</td>
                    <td className="table-td text-xs" style={{ color: 'var(--text-muted)' }}>{t.screen}</td>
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
