import { useState, useEffect, useCallback } from 'react'
import toast from 'react-hot-toast'
import {
  Star, RefreshCw, Calendar, ChevronDown, ChevronUp,
  Loader2, RotateCw, History, Zap, AlertCircle, CheckCircle
} from 'lucide-react'
import { horoscopeAPI } from '../api'
import Spinner from '../components/common/Spinner'
import Badge from '../components/common/Badge'
import EmptyState from '../components/common/EmptyState'

const SIGNS = [
  'aries','taurus','gemini','cancer','leo','virgo',
  'libra','scorpio','sagittarius','capricorn','aquarius','pisces'
]
const SIGN_EMOJIS = {
  aries:'♈',taurus:'♉',gemini:'♊',cancer:'♋',leo:'♌',virgo:'♍',
  libra:'♎',scorpio:'♏',sagittarius:'♐',capricorn:'♑',aquarius:'♒',pisces:'♓'
}

const RATING_LABELS = {
  health:'Health', wealth:'Wealth', family:'Family',
  loveMatters:'Love', occupation:'Career', marriedLife:'Marriage'
}

function RatingBar({ label, value }) {
  const [num] = (value || '0/5').split('/')
  const pct = Math.round((parseInt(num) / 5) * 100)
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs">
        <span className="text-ink-500">{label}</span>
        <span className="text-ink-300 font-medium">{value || '—'}</span>
      </div>
      <div className="h-1.5 bg-ink-800 rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-accent-600 to-accent-400 rounded-full transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}

function HoroscopeCard({ record, onScrape, scraping }) {
  const [expanded, setExpanded] = useState(false)
  const sign = record?.sign
  const hasData = !!record?.prediction

  return (
    <div className={`glass-card overflow-hidden border transition-colors ${
      hasData ? 'border-ink-800/60' : 'border-ink-800/30 opacity-60'
    }`}>
      {/* Sign header */}
      <div
        className="flex items-center justify-between px-4 py-3 cursor-pointer hover:bg-ink-800/30 transition-colors"
        onClick={() => hasData && setExpanded(!expanded)}
      >
        <div className="flex items-center gap-2.5">
          <span className="text-xl">{SIGN_EMOJIS[sign]}</span>
          <div>
            <p className="text-sm font-semibold text-ink-100 capitalize">{sign}</p>
            {hasData
              ? <p className="text-xs text-ink-500">{record.date} · by {record.author}</p>
              : <p className="text-xs text-rose-400">No data for today</p>
            }
          </div>
        </div>
        <div className="flex items-center gap-2">
          {hasData && (
            <Badge variant="green" className="text-xs">Available</Badge>
          )}
          <button
            onClick={(e) => { e.stopPropagation(); onScrape(sign) }}
            disabled={scraping === sign}
            className="p-1.5 rounded-lg text-ink-500 hover:text-accent-400 hover:bg-accent-500/10 transition-colors"
            title={`Scrape ${sign}`}
          >
            {scraping === sign
              ? <Loader2 size={14} className="animate-spin" />
              : <RotateCw size={14} />
            }
          </button>
          {hasData && (
            expanded ? <ChevronUp size={15} className="text-ink-500" />
                     : <ChevronDown size={15} className="text-ink-500" />
          )}
        </div>
      </div>

      {/* Expanded details */}
      {expanded && hasData && (
        <div className="px-4 pb-4 space-y-4 border-t border-ink-800/40 pt-3 animate-slide-up">
          <p className="text-sm text-ink-300 leading-relaxed">{record.prediction}</p>

          {/* Highlights */}
          <div className="flex flex-wrap gap-2">
            {record.luckyNumber && (
              <div className="flex items-center gap-1.5 px-2.5 py-1 bg-ink-800 rounded-lg text-xs">
                <span className="text-amber-400">🍀</span>
                <span className="text-ink-400">Lucky Number:</span>
                <span className="text-ink-200 font-medium">{record.luckyNumber}</span>
              </div>
            )}
            {record.luckyColor && (
              <div className="flex items-center gap-1.5 px-2.5 py-1 bg-ink-800 rounded-lg text-xs">
                <span>🎨</span>
                <span className="text-ink-400">Color:</span>
                <span className="text-ink-200 font-medium">{record.luckyColor}</span>
              </div>
            )}
          </div>

          {record.remedy && (
            <div className="p-3 bg-emerald-500/5 border border-emerald-500/15 rounded-xl">
              <p className="text-xs text-emerald-400 font-medium mb-1">🙏 Remedy</p>
              <p className="text-sm text-ink-300">{record.remedy}</p>
            </div>
          )}

          {/* Ratings */}
          {record.ratings && Object.values(record.ratings).some(Boolean) && (
            <div className="space-y-2">
              <p className="text-xs font-medium text-ink-500">Today's Ratings</p>
              <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                {Object.entries(RATING_LABELS).map(([key, label]) => (
                  record.ratings[key]
                    ? <RatingBar key={key} label={label} value={record.ratings[key]} />
                    : null
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function HistoryDrawer({ sign, onClose }) {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [days, setDays] = useState(7)

  const fetch = useCallback(async () => {
    setLoading(true)
    try {
      const res = await horoscopeAPI.getHistory(sign, days)
      setData(res.data.data || [])
    } catch { setData([]) }
    finally { setLoading(false) }
  }, [sign, days])

  useEffect(() => { fetch() }, [fetch])

  return (
    <div className="glass-card overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-ink-800/60">
        <div className="flex items-center gap-2">
          <History size={17} className="text-accent-400" />
          <h3 className="text-sm font-semibold text-ink-100 capitalize">{sign} History</h3>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={days}
            onChange={e => setDays(Number(e.target.value))}
            className="input-field py-1 px-2 text-xs w-auto"
          >
            {[7, 14, 30].map(d => <option key={d} value={d}>Last {d} days</option>)}
          </select>
          <button onClick={onClose} className="btn-ghost text-xs py-1">Close</button>
        </div>
      </div>
      <div className="p-4 space-y-2 max-h-96 overflow-y-auto">
        {loading ? (
          <div className="flex justify-center py-8"><Spinner /></div>
        ) : data.length === 0 ? (
          <EmptyState icon={History} title="No history found" description={`No horoscope data for ${sign} in the last ${days} days`} />
        ) : data.map(r => (
          <div key={r.date} className="p-3 bg-ink-900/50 rounded-xl border border-ink-800">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-semibold text-ink-300">{r.date}</span>
              <div className="flex gap-2 text-xs text-ink-500">
                {r.luckyNumber && <span>#{r.luckyNumber}</span>}
                {r.luckyColor && <span>{r.luckyColor}</span>}
              </div>
            </div>
            <p className="text-xs text-ink-400 leading-relaxed line-clamp-3">{r.prediction}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function HoroscopePage() {
  const [records, setRecords] = useState({})
  const [loading, setLoading] = useState(true)
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [scraping, setScraping] = useState(null) // sign name or 'all'
  const [scrapeResult, setScrapeResult] = useState(null)
  const [historySign, setHistorySign] = useState(null)

  const fetchToday = useCallback(async () => {
    setLoading(true)
    try {
      const { data } = await horoscopeAPI.getToday(date)
      const map = {}
      ;(data.data || []).forEach(r => { map[r.sign] = r })
      setRecords(map)
    } catch {
      toast.error('Failed to load horoscope data')
    } finally {
      setLoading(false)
    }
  }, [date])

  useEffect(() => { fetchToday() }, [fetchToday])

  const handleScrapeAll = async () => {
    setScraping('all'); setScrapeResult(null)
    try {
      const { data } = await horoscopeAPI.scrapeAll()
      setScrapeResult({ success: data.success, message: data.message, scraped: data.scraped, failed: data.failed })
      toast.success(`Scraped ${data.scraped} signs`)
      fetchToday()
    } catch (err) {
      const msg = err?.response?.data?.message || 'Scraping failed'
      setScrapeResult({ success: false, message: msg })
      toast.error(msg)
    } finally {
      setScraping(null)
    }
  }

  const handleScrapeSign = async (sign) => {
    setScraping(sign)
    try {
      await horoscopeAPI.scrapeSign(sign)
      toast.success(`${sign} scraped successfully`)
      fetchToday()
    } catch (err) {
      toast.error(err?.response?.data?.message || `Failed to scrape ${sign}`)
    } finally {
      setScraping(null)
    }
  }

  const available = Object.keys(records).length
  const today = new Date().toISOString().split('T')[0]

  return (
    <div className="space-y-5 animate-slide-up">
      {/* Header controls */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div>
          <p className="text-sm text-ink-500">
            {available}/12 signs available for{' '}
            <span className="text-ink-300 font-medium">{date}</span>
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <input
            type="date"
            value={date}
            max={today}
            onChange={e => setDate(e.target.value)}
            className="input-field py-2 text-sm"
          />
          <button
            onClick={handleScrapeAll}
            disabled={!!scraping}
            className="btn-primary"
          >
            {scraping === 'all'
              ? <><Spinner size="sm" /> Scraping All...</>
              : <><Zap size={15} /> Scrape All 12</>
            }
          </button>
          <button onClick={fetchToday} disabled={loading} className="btn-secondary p-2.5">
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {/* Scrape result banner */}
      {scrapeResult && (
        <div className={`flex items-center gap-3 p-3 rounded-xl border animate-slide-up ${
          scrapeResult.success
            ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-300'
            : 'bg-rose-500/10 border-rose-500/25 text-rose-300'
        }`}>
          {scrapeResult.success
            ? <CheckCircle size={16} className="flex-shrink-0" />
            : <AlertCircle size={16} className="flex-shrink-0" />}
          <span className="text-sm">{scrapeResult.message}</span>
          {scrapeResult.scraped !== undefined && (
            <span className="text-xs opacity-70">· {scrapeResult.scraped} scraped · {scrapeResult.failed} failed</span>
          )}
          <button onClick={() => setScrapeResult(null)} className="ml-auto text-xs opacity-60">✕</button>
        </div>
      )}

      {/* History drawer */}
      {historySign && (
        <HistoryDrawer sign={historySign} onClose={() => setHistorySign(null)} />
      )}

      {/* Cards grid */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="text-center space-y-3">
            <Spinner size="lg" />
            <p className="text-sm text-ink-500">Loading horoscope data...</p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {SIGNS.map(sign => (
            <div key={sign} className="space-y-1">
              <HoroscopeCard
                record={records[sign] ? { ...records[sign] } : { sign }}
                onScrape={handleScrapeSign}
                scraping={scraping}
              />
              <button
                onClick={() => setHistorySign(historySign === sign ? null : sign)}
                className="w-full text-xs text-ink-600 hover:text-ink-400 flex items-center justify-center gap-1 py-0.5 transition-colors"
              >
                <History size={11} />
                {historySign === sign ? 'Hide history' : 'View history'}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
