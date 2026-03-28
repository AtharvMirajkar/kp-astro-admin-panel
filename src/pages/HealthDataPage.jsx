import { useState, useCallback } from 'react'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import {
  Heart, Search, Database, Plus, Globe, RefreshCw,
  CheckCircle, AlertCircle, BookOpen, Edit2, X
} from 'lucide-react'
import { healthAPI } from '../api'
import FormField from '../components/common/FormField'
import Spinner from '../components/common/Spinner'
import Badge from '../components/common/Badge'
import Modal from '../components/common/Modal'

const SIGNS_EN = [
  'aries','taurus','gemini','cancer','leo','virgo',
  'libra','scorpio','sagittarius','capricorn','aquarius','pisces'
]
const LANGUAGES = [
  { value: 'en', label: 'English' },
  { value: 'hi', label: 'Hindi (हिंदी)' },
  { value: 'mr', label: 'Marathi (मराठी)' },
]

// ── Reading Lookup Tab ────────────────────────────────────────────────────────
function ReadingLookupTab() {
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: { language: 'en' }
  })

  const onSubmit = async ({ rashi, lagna, language }) => {
    setLoading(true); setResult(null)
    try {
      const { data } = await healthAPI.getReading({ rashi, lagna, language })
      setResult(data)
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to fetch reading')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-5">
      <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <FormField label="Rashi (Moon Sign)" error={errors.rashi?.message}>
          <select className={`input-field ${errors.rashi ? 'input-field-error' : ''}`}
            {...register('rashi', { required: 'Rashi is required' })}>
            <option value="">Select Rashi...</option>
            {SIGNS_EN.map(s => <option key={s} value={s} className="capitalize">{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
          </select>
        </FormField>
        <FormField label="Lagna (Ascendant)" error={errors.lagna?.message}>
          <select className={`input-field ${errors.lagna ? 'input-field-error' : ''}`}
            {...register('lagna', { required: 'Lagna is required' })}>
            <option value="">Select Lagna...</option>
            {SIGNS_EN.map(s => <option key={s} value={s} className="capitalize">{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
          </select>
        </FormField>
        <FormField label="Language">
          <select className="input-field" {...register('language')}>
            {LANGUAGES.map(l => <option key={l.value} value={l.value}>{l.label}</option>)}
          </select>
        </FormField>
        <div className="sm:col-span-3">
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? <><Spinner size="sm" /> Searching...</> : <><Search size={15} /> Look Up Reading</>}
          </button>
        </div>
      </form>

      {result && (
        <div className="animate-slide-up">
          {result.found === false ? (
            <div className="p-5 bg-amber-500/5 border border-amber-500/20 rounded-xl">
              <div className="flex items-start gap-3">
                <AlertCircle size={18} className="text-amber-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-amber-300">Reading Not Available Yet</p>
                  <p className="text-sm text-ink-400 mt-1">{result.message}</p>
                  <div className="flex gap-3 mt-2 text-xs text-ink-500">
                    <span>Rashi: <strong className="text-ink-300 capitalize">{result.rashi}</strong></span>
                    <span>Lagna: <strong className="text-ink-300 capitalize">{result.lagna}</strong></span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="glass-card p-5 border border-emerald-500/20">
              <div className="flex items-center gap-2 mb-3">
                <CheckCircle size={16} className="text-emerald-400" />
                <span className="text-sm font-semibold text-emerald-300">Reading Found</span>
                <Badge variant="blue">{result.data?.code}</Badge>
                <Badge variant={result.data?.isPublished ? 'green' : 'gray'}>
                  {result.data?.isPublished ? 'Published' : 'Draft'}
                </Badge>
              </div>
              <div className="grid grid-cols-2 gap-3 mb-3 text-xs">
                <div>
                  <span className="text-ink-500">Rashi (Moon Sign)</span>
                  <p className="text-ink-200 font-semibold capitalize">
                    {result.data?.rashi?.en} / {result.data?.rashi?.hi} / {result.data?.rashi?.mr}
                  </p>
                </div>
                <div>
                  <span className="text-ink-500">Lagna (Ascendant)</span>
                  <p className="text-ink-200 font-semibold capitalize">
                    {result.data?.lagna?.en} / {result.data?.lagna?.hi} / {result.data?.lagna?.mr}
                  </p>
                </div>
              </div>
              <div className="p-4 bg-ink-900/60 rounded-xl border border-ink-800">
                <p className="text-xs text-ink-500 mb-2 font-medium">Health Reading Content</p>
                <p className="text-sm text-ink-300 leading-relaxed whitespace-pre-wrap">
                  {result.data?.content?.en || result.message}
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// ── Combinations Browser Tab ──────────────────────────────────────────────────
function CombinationsTab() {
  const [loading, setLoading] = useState(false)
  const [combinations, setCombinations] = useState([])
  const [language, setLanguage] = useState('en')
  const [filterRashi, setFilterRashi] = useState('')

  const fetchCombinations = useCallback(async () => {
    setLoading(true)
    try {
      const { data } = await healthAPI.getCombinations(language)
      setCombinations(data.data || [])
    } catch {
      toast.error('Failed to fetch combinations')
    } finally {
      setLoading(false)
    }
  }, [language])

  const filtered = filterRashi
    ? combinations.filter(c => c.rashi?.en === filterRashi)
    : combinations

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3 items-center">
        <select value={language} onChange={e => setLanguage(e.target.value)} className="input-field w-auto">
          {LANGUAGES.map(l => <option key={l.value} value={l.value}>{l.label}</option>)}
        </select>
        <select value={filterRashi} onChange={e => setFilterRashi(e.target.value)} className="input-field w-auto">
          <option value="">All Rashis</option>
          {SIGNS_EN.map(s => <option key={s} value={s} className="capitalize">{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
        </select>
        <button onClick={fetchCombinations} disabled={loading} className="btn-primary">
          {loading ? <><Spinner size="sm" /> Loading...</> : <><Search size={15} /> Fetch Combinations</>}
        </button>
        <span className="text-xs text-ink-500">{combinations.length} total{filterRashi ? ` · ${filtered.length} filtered` : ''}</span>
      </div>

      {filtered.length > 0 && (
        <div className="overflow-hidden rounded-xl border border-ink-800/60">
          <div className="overflow-x-auto max-h-96 overflow-y-auto">
            <table className="w-full">
              <thead className="bg-ink-900/80 sticky top-0">
                <tr>
                  <th className="table-th">Code</th>
                  <th className="table-th">Rashi (Moon Sign)</th>
                  <th className="table-th">Lagna (Ascendant)</th>
                  <th className="table-th">Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((c, i) => (
                  <tr key={c.code || i} className="table-row">
                    <td className="table-td font-mono text-xs text-accent-400">{c.code}</td>
                    <td className="table-td capitalize text-ink-300">{c.rashi?.[language] || c.rashi?.en}</td>
                    <td className="table-td capitalize text-ink-300">{c.lagna?.[language] || c.lagna?.en}</td>
                    <td className="table-td">
                      <Badge variant={c.isPublished ? 'green' : 'gray'}>
                        {c.isPublished ? 'Published' : 'Draft'}
                      </Badge>
                    </td>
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

// ── Upsert Reading Tab ────────────────────────────────────────────────────────
function UpsertTab({ onSuccess }) {
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const { register, handleSubmit, watch, reset, formState: { errors } } = useForm({
    defaultValues: { isPublished: true }
  })
  const rashiEn = watch('rashiEn')
  const lagnaEn = watch('lagnaEn')

  const autoCode = rashiEn && lagnaEn
    ? `${rashiEn.substring(0,3)}_${lagnaEn.substring(0,3)}`.toUpperCase()
    : ''

  const onSubmit = async (values) => {
    setLoading(true); setResult(null)
    try {
      const payload = {
        code: values.code || autoCode,
        rashi: { en: values.rashiEn, hi: values.rashiHi || '', mr: values.rashiMr || '' },
        lagna: { en: values.lagnaEn, hi: values.lagnaHi || '', mr: values.lagnaMr || '' },
        content: { en: values.contentEn, hi: values.contentHi || '', mr: values.contentMr || '' },
        isPublished: values.isPublished,
      }
      const { data } = await healthAPI.upsert(payload)
      setResult({ success: true, message: data.message })
      toast.success('Health reading saved!')
      onSuccess?.()
    } catch (err) {
      const msg = err?.response?.data?.message || 'Failed to save reading'
      setResult({ success: false, message: msg })
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {result && (
        <div className={`flex items-center gap-2 p-3 rounded-xl border text-sm animate-slide-up ${
          result.success
            ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-300'
            : 'bg-rose-500/10 border-rose-500/25 text-rose-300'
        }`}>
          {result.success ? <CheckCircle size={15} /> : <AlertCircle size={15} />}
          {result.message}
        </div>
      )}

      {/* Rashi + Lagna row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-3">
          <p className="text-xs font-semibold text-ink-400 uppercase tracking-wide">Rashi (Moon Sign)</p>
          <FormField label="English *" error={errors.rashiEn?.message}>
            <select className={`input-field ${errors.rashiEn ? 'input-field-error' : ''}`}
              {...register('rashiEn', { required: 'Required' })}>
              <option value="">Select...</option>
              {SIGNS_EN.map(s => <option key={s} value={s} className="capitalize">{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
            </select>
          </FormField>
          <FormField label="Hindi">
            <input className="input-field" placeholder="e.g. मेष" {...register('rashiHi')} />
          </FormField>
          <FormField label="Marathi">
            <input className="input-field" placeholder="e.g. मेष" {...register('rashiMr')} />
          </FormField>
        </div>
        <div className="space-y-3">
          <p className="text-xs font-semibold text-ink-400 uppercase tracking-wide">Lagna (Ascendant)</p>
          <FormField label="English *" error={errors.lagnaEn?.message}>
            <select className={`input-field ${errors.lagnaEn ? 'input-field-error' : ''}`}
              {...register('lagnaEn', { required: 'Required' })}>
              <option value="">Select...</option>
              {SIGNS_EN.map(s => <option key={s} value={s} className="capitalize">{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
            </select>
          </FormField>
          <FormField label="Hindi">
            <input className="input-field" placeholder="e.g. वृश्चिक" {...register('lagnaHi')} />
          </FormField>
          <FormField label="Marathi">
            <input className="input-field" placeholder="e.g. वृश्चिक" {...register('lagnaMr')} />
          </FormField>
        </div>
      </div>

      {/* Code + Published */}
      <div className="flex gap-4 items-end">
        <FormField label="Code (auto-generated if empty)" className="flex-1">
          <input
            className="input-field font-mono text-sm"
            placeholder={autoCode || 'e.g. ARI_SCO'}
            {...register('code')}
          />
        </FormField>
        <label className="flex items-center gap-2 cursor-pointer pb-3">
          <input type="checkbox" className="w-4 h-4 rounded border-ink-700 bg-ink-800 text-accent-500" {...register('isPublished')} />
          <span className="text-sm text-ink-300">Published</span>
        </label>
      </div>

      {/* Content */}
      <div className="space-y-3">
        <p className="text-xs font-semibold text-ink-400 uppercase tracking-wide">Health Reading Content</p>
        <FormField label="English *" error={errors.contentEn?.message}>
          <textarea
            className={`input-field resize-none ${errors.contentEn ? 'input-field-error' : ''}`}
            rows={4} placeholder="English health reading text..."
            {...register('contentEn', { required: 'English content is required' })}
          />
        </FormField>
        <FormField label="Hindi">
          <textarea className="input-field resize-none" rows={3} placeholder="हिंदी में स्वास्थ्य पाठन..." {...register('contentHi')} />
        </FormField>
        <FormField label="Marathi">
          <textarea className="input-field resize-none" rows={3} placeholder="मराठीत आरोग्य वाचन..." {...register('contentMr')} />
        </FormField>
      </div>

      <div className="flex gap-3">
        <button type="button" onClick={() => reset()} className="btn-secondary">Clear</button>
        <button type="submit" className="btn-primary flex-1" disabled={loading}>
          {loading ? <><Spinner size="sm" /> Saving...</> : <><Edit2 size={15} /> Save Reading</>}
        </button>
      </div>
    </form>
  )
}

// ── Seed Tab ──────────────────────────────────────────────────────────────────
function SeedTab() {
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [confirmed, setConfirmed] = useState(false)

  const handleSeed = async () => {
    if (!confirmed) { setConfirmed(true); return }
    setLoading(true)
    try {
      const { data } = await healthAPI.seed()
      setResult({ success: true, message: data.message || 'Database seeded successfully' })
      toast.success('Health data seeded!')
      setConfirmed(false)
    } catch (err) {
      const msg = err?.response?.data?.message || 'Seeding failed'
      setResult({ success: false, message: msg })
      toast.error(msg)
      setConfirmed(false)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="p-5 bg-ink-900/50 rounded-xl border border-ink-800 text-center">
        <div className="w-14 h-14 rounded-2xl bg-accent-500/10 flex items-center justify-center mx-auto mb-3">
          <Database size={24} className="text-accent-400" />
        </div>
        <h3 className="text-base font-semibold text-ink-100 mb-1">Seed Health Data</h3>
        <p className="text-sm text-ink-500 max-w-sm mx-auto">
          Populate the database from the bundled JSON data file. Safe to run multiple times — existing records are skipped.
        </p>
      </div>

      {result && (
        <div className={`flex items-center gap-2 p-3 rounded-xl border text-sm animate-slide-up ${
          result.success
            ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-300'
            : 'bg-rose-500/10 border-rose-500/25 text-rose-300'
        }`}>
          {result.success ? <CheckCircle size={15} /> : <AlertCircle size={15} />}
          {result.message}
        </div>
      )}

      {confirmed ? (
        <div className="space-y-2">
          <div className="p-3 bg-amber-500/10 border border-amber-500/25 rounded-xl text-sm text-amber-300 text-center">
            ⚠ This will insert records from the JSON data file. Continue?
          </div>
          <div className="flex gap-2">
            <button onClick={() => setConfirmed(false)} className="btn-secondary flex-1">Cancel</button>
            <button onClick={handleSeed} className="btn-primary flex-1" disabled={loading}>
              {loading ? <><Spinner size="sm" /> Seeding...</> : 'Yes, Seed Now'}
            </button>
          </div>
        </div>
      ) : (
        <button onClick={handleSeed} className="btn-primary w-full">
          <Database size={15} /> Seed Health Database
        </button>
      )}
    </div>
  )
}

// ── Main Page ─────────────────────────────────────────────────────────────────
const TABS = [
  { id: 'lookup',       label: 'Reading Lookup',  icon: Search },
  { id: 'combinations', label: 'Combinations',    icon: BookOpen },
  { id: 'upsert',       label: 'Add / Edit',      icon: Edit2 },
  { id: 'seed',         label: 'Seed Database',   icon: Database },
]

export default function HealthDataPage() {
  const [tab, setTab] = useState('lookup')

  return (
    <div className="space-y-5 animate-slide-up max-w-3xl mx-auto">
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

        <div className="p-5">
          {tab === 'lookup'       && <ReadingLookupTab />}
          {tab === 'combinations' && <CombinationsTab />}
          {tab === 'upsert'       && <UpsertTab onSuccess={() => setTab('combinations')} />}
          {tab === 'seed'         && <SeedTab />}
        </div>
      </div>
    </div>
  )
}
