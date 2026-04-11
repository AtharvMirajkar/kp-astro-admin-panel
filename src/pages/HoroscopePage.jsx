import { useState, useEffect, useCallback } from "react";
import toast from "react-hot-toast";
import {
  RefreshCw,
  Zap,
  RotateCw,
  History,
  Loader2,
  CheckCircle,
  AlertCircle,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { horoscopeAPI } from "../api";
import Spinner from "../components/common/Spinner";
import Badge from "../components/common/Badge";
import EmptyState from "../components/common/EmptyState";

const SIGNS = [
  "aries",
  "taurus",
  "gemini",
  "cancer",
  "leo",
  "virgo",
  "libra",
  "scorpio",
  "sagittarius",
  "capricorn",
  "aquarius",
  "pisces",
];

const SIGN_EMOJIS = {
  aries: "♈",
  taurus: "♉",
  gemini: "♊",
  cancer: "♋",
  leo: "♌",
  virgo: "♍",
  libra: "♎",
  scorpio: "♏",
  sagittarius: "♐",
  capricorn: "♑",
  aquarius: "♒",
  pisces: "♓",
};

const RATING_LABELS = {
  health: "Health",
  wealth: "Wealth",
  family: "Family",
  loveMatters: "Love",
  occupation: "Career",
  marriedLife: "Marriage",
};

// Language Configuration
const LANGUAGES = [
  { code: "en", label: "English", flag: "🇬🇧" },
  { code: "hi", label: "हिंदी", flag: "🇮🇳" },
  { code: "mr", label: "मराठी", flag: "🇮🇳" },
];

// ── Rating Bar Component ─────────────────────────────────────────────────────
function RatingBar({ label, value }) {
  const num = value ? value.split("/")[0] : "0";
  const pct = Math.round((parseInt(num) / 5) * 100);

  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs">
        <span style={{ color: "var(--text-muted)" }}>{label}</span>
        <span
          className="font-medium"
          style={{ color: "var(--text-secondary)" }}
        >
          {value || "—"}
        </span>
      </div>
      <div
        className="h-1.5 rounded-full overflow-hidden"
        style={{ background: "var(--bg-surface-3)" }}
      >
        <div
          className="h-full bg-gradient-to-r from-accent-600 to-accent-400 rounded-full transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

// ── Horoscope Card Component ─────────────────────────────────────────────────
function HoroscopeCard({ record, onScrape, scraping }) {
  const [expanded, setExpanded] = useState(false);
  const sign = record ? record.sign : "";
  const hasData = record && record.prediction ? true : false;

  return (
    <div
      className="glass-card overflow-hidden transition-all duration-200"
      style={{ opacity: hasData ? 1 : 0.6 }}
    >
      <div
        className="flex items-center justify-between px-4 py-3 cursor-pointer transition-colors"
        style={{ borderBottom: expanded ? "1px solid var(--border)" : "none" }}
        onClick={() => hasData && setExpanded((v) => !v)}
        onMouseEnter={(e) =>
          (e.currentTarget.style.background = "var(--table-row-hover)")
        }
        onMouseLeave={(e) => (e.currentTarget.style.background = "")}
      >
        <div className="flex items-center gap-2.5">
          <span className="text-xl">{SIGN_EMOJIS[sign] || ""}</span>
          <div>
            <p
              className="text-sm font-semibold capitalize"
              style={{ color: "var(--text-primary)" }}
            >
              {sign}
            </p>
            {hasData ? (
              <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                {record.date} · {record.author}
              </p>
            ) : (
              <p className="text-xs" style={{ color: "#fb7185" }}>
                No data for today
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {hasData && (
            <Badge variant="green" className="text-xs">
              Available
            </Badge>
          )}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onScrape(sign);
            }}
            disabled={scraping === sign}
            title={`Re-scrape ${sign}`}
            className="p-1.5 rounded-lg transition-all duration-150"
            style={{ color: "var(--text-muted)" }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = "#5e84ff";
              e.currentTarget.style.background = "rgba(58,94,255,0.10)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = "var(--text-muted)";
              e.currentTarget.style.background = "";
            }}
          >
            {scraping === sign ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <RotateCw size={14} />
            )}
          </button>
          {hasData &&
            (expanded ? (
              <ChevronUp size={15} style={{ color: "var(--text-muted)" }} />
            ) : (
              <ChevronDown size={15} style={{ color: "var(--text-muted)" }} />
            ))}
        </div>
      </div>

      {expanded && hasData && (
        <div className="px-4 pb-4 pt-3 space-y-4 animate-slide-up">
          <p
            className="text-sm leading-relaxed"
            style={{ color: "var(--text-secondary)" }}
          >
            {record.prediction}
          </p>

          <div className="flex flex-wrap gap-2">
            {record.luckyNumber && (
              <div
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs"
                style={{
                  background: "var(--bg-surface-2)",
                  border: "1px solid var(--border)",
                }}
              >
                <span>🍀</span>
                <span style={{ color: "var(--text-muted)" }}>
                  Lucky Number:
                </span>
                <span
                  className="font-semibold"
                  style={{ color: "var(--text-secondary)" }}
                >
                  {record.luckyNumber}
                </span>
              </div>
            )}
            {record.luckyColor && (
              <div
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs"
                style={{
                  background: "var(--bg-surface-2)",
                  border: "1px solid var(--border)",
                }}
              >
                <span>🎨</span>
                <span style={{ color: "var(--text-muted)" }}>Color:</span>
                <span
                  className="font-semibold"
                  style={{ color: "var(--text-secondary)" }}
                >
                  {record.luckyColor}
                </span>
              </div>
            )}
          </div>

          {record.remedy && (
            <div
              className="p-3 rounded-xl"
              style={{
                background: "rgba(16,185,129,0.06)",
                border: "1px solid rgba(16,185,129,0.18)",
              }}
            >
              <p
                className="text-xs font-semibold mb-1"
                style={{ color: "#34d399" }}
              >
                🙏 Remedy
              </p>
              <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
                {record.remedy}
              </p>
            </div>
          )}

          {record.ratings && Object.values(record.ratings).some(Boolean) && (
            <div className="space-y-2">
              <p
                className="text-xs font-semibold"
                style={{ color: "var(--text-muted)" }}
              >
                Today's Ratings
              </p>
              <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                {Object.entries(RATING_LABELS).map(([key, label]) =>
                  record.ratings[key] ? (
                    <RatingBar
                      key={key}
                      label={label}
                      value={record.ratings[key]}
                    />
                  ) : null,
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ── History Drawer Component ─────────────────────────────────────────────────
function HistoryDrawer({ sign, language, onClose }) {
  const [historyData, setHistoryData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [days, setDays] = useState(7);

  const fetchHistory = useCallback(async () => {
    setLoading(true);
    try {
      const res = await horoscopeAPI.getHistory(sign, days, language);
      setHistoryData(res.data ? res.data.data || [] : []);
    } catch {
      setHistoryData([]);
    } finally {
      setLoading(false);
    }
  }, [sign, days, language]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  return (
    <div className="glass-card overflow-hidden animate-slide-up">
      <div
        className="flex items-center justify-between px-5 py-3.5"
        style={{ borderBottom: "1px solid var(--border)" }}
      >
        <div className="flex items-center gap-2">
          <History size={16} className="text-accent-500" />
          <h3
            className="text-sm font-semibold capitalize"
            style={{ color: "var(--text-primary)" }}
          >
            {sign} History
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={days}
            onChange={(e) => setDays(Number(e.target.value))}
            className="input-field py-1 px-2 text-xs w-auto"
          >
            {[7, 14, 30].map((d) => (
              <option key={d} value={d}>
                Last {d} days
              </option>
            ))}
          </select>
          <button onClick={onClose} className="btn-ghost text-xs py-1">
            Close
          </button>
        </div>
      </div>

      <div className="p-4 space-y-2 max-h-96 overflow-y-auto">
        {loading ? (
          <div className="flex justify-center py-8">
            <Spinner />
          </div>
        ) : historyData.length === 0 ? (
          <EmptyState
            icon={History}
            title="No history found"
            description={`No horoscope data for ${sign} in the last ${days} days`}
          />
        ) : (
          historyData.map((r) => (
            <div
              key={r.date}
              className="p-3 rounded-xl"
              style={{
                background: "var(--bg-surface-2)",
                border: "1px solid var(--border)",
              }}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span
                  className="text-xs font-semibold"
                  style={{ color: "var(--text-secondary)" }}
                >
                  {r.date}
                </span>
                <div
                  className="flex gap-2 text-xs"
                  style={{ color: "var(--text-muted)" }}
                >
                  {r.luckyNumber && <span>#{r.luckyNumber}</span>}
                  {r.luckyColor && <span>{r.luckyColor}</span>}
                </div>
              </div>
              <p
                className="text-xs leading-relaxed line-clamp-3"
                style={{ color: "var(--text-muted)" }}
              >
                {r.prediction}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

// ── Main Horoscope Page ──────────────────────────────────────────────────────
export default function HoroscopePage() {
  const [records, setRecords] = useState({});
  const [loading, setLoading] = useState(true);
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [language, setLanguage] = useState("en");
  const [scraping, setScraping] = useState(null);
  const [scrapeResult, setScrapeResult] = useState(null);
  const [historySign, setHistorySign] = useState(null);

  const today = new Date().toISOString().split("T")[0];

  const fetchToday = useCallback(async () => {
    setLoading(true);
    try {
      const response = await horoscopeAPI.getToday(date, language);
      const data = response.data || {};
      const map = {};
      if (data.data && Array.isArray(data.data)) {
        data.data.forEach((r) => {
          map[r.sign] = r;
        });
      }
      setRecords(map);
    } catch (err) {
      toast.error("Failed to load horoscope data");
    } finally {
      setLoading(false);
    }
  }, [date, language]);

  useEffect(() => {
    fetchToday();
  }, [fetchToday]);

  const handleScrapeAll = async () => {
    setScraping("all");
    setScrapeResult(null);
    try {
      const { data } = await horoscopeAPI.scrapeAll();
      setScrapeResult({
        success: data.success || false,
        message: data.message || "Scraping completed",
        scraped: data.scraped || 0,
        failed: data.failed || 0,
      });
      toast.success(`Scraped ${data.scraped || 0} signs`);
      fetchToday();
    } catch (err) {
      const msg = err?.response?.data?.message || "Scraping failed";
      setScrapeResult({ success: false, message: msg });
      toast.error(msg);
    } finally {
      setScraping(null);
    }
  };

  const handleScrapeSign = async (sign) => {
    setScraping(sign);
    try {
      await horoscopeAPI.scrapeSign(sign);
      toast.success(`${sign} scraped successfully`);
      fetchToday();
    } catch (err) {
      toast.error(err?.response?.data?.message || `Failed to scrape ${sign}`);
    } finally {
      setScraping(null);
    }
  };

  const available = Object.keys(records).length;

  return (
    <div className="space-y-5 animate-slide-up">
      {/* Controls Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <p className="text-sm" style={{ color: "var(--text-muted)" }}>
          <span
            className="font-semibold"
            style={{ color: "var(--text-primary)" }}
          >
            {available}/12
          </span>{" "}
          signs available for{" "}
          <span
            className="font-medium"
            style={{ color: "var(--text-secondary)" }}
          >
            {date}
          </span>
        </p>

        <div className="flex items-center gap-3 flex-wrap">
          {/* Single Line Language Selector */}
          <div className="flex items-center bg-[var(--bg-surface-2)] border border-[var(--border)] rounded-xl p-1">
            {LANGUAGES.map(({ code, label, flag }) => (
              <button
                key={code}
                onClick={() => setLanguage(code)}
                className={`flex-1 px-5 py-2.5 text-sm rounded-lg font-medium transition-all duration-200 flex items-center justify-center gap-2 whitespace-nowrap ${
                  language === code
                    ? "bg-white dark:bg-zinc-800 shadow-sm text-[var(--text-primary)]"
                    : "text-[var(--text-muted)] hover:text-[var(--text-secondary)] hover:bg-[var(--bg-surface-3)]"
                }`}
              >
                <span className="text-base">{flag}</span>
                <span>{label}</span>
              </button>
            ))}
          </div>

          {/* Date Picker */}
          <input
            type="date"
            value={date}
            max={today}
            onChange={(e) => setDate(e.target.value)}
            className="input-field py-2 text-sm"
          />

          {/* Scrape All Button */}
          <button
            onClick={handleScrapeAll}
            disabled={!!scraping}
            className="btn-primary whitespace-nowrap"
          >
            {scraping === "all" ? (
              <>
                <Spinner size="sm" /> Scraping…
              </>
            ) : (
              <>
                <Zap size={15} /> Scrape All 12
              </>
            )}
          </button>

          {/* Refresh Button */}
          <button
            onClick={fetchToday}
            disabled={loading}
            className="btn-secondary p-2.5"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          </button>
        </div>
      </div>

      {/* Scrape Result Banner */}
      {scrapeResult && (
        <div
          className="flex items-center gap-3 p-3 rounded-xl animate-slide-up"
          style={{
            background: scrapeResult.success
              ? "rgba(16,185,129,0.08)"
              : "rgba(244,63,94,0.08)",
            border: `1px solid ${
              scrapeResult.success
                ? "rgba(16,185,129,0.25)"
                : "rgba(244,63,94,0.25)"
            }`,
            color: scrapeResult.success ? "#34d399" : "#fb7185",
          }}
        >
          {scrapeResult.success ? (
            <CheckCircle size={16} className="flex-shrink-0" />
          ) : (
            <AlertCircle size={16} className="flex-shrink-0" />
          )}
          <span className="text-sm flex-1">{scrapeResult.message}</span>
          {scrapeResult.scraped !== undefined && (
            <span className="text-xs opacity-70">
              {scrapeResult.scraped} scraped · {scrapeResult.failed} failed
            </span>
          )}
          <button
            onClick={() => setScrapeResult(null)}
            className="text-xs opacity-50 hover:opacity-100"
          >
            ✕
          </button>
        </div>
      )}

      {/* History Drawer - Now passes language */}
      {historySign && (
        <HistoryDrawer
          sign={historySign}
          language={language}
          onClose={() => setHistorySign(null)}
        />
      )}

      {/* Main Content */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3">
          <Spinner size="lg" />
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>
            Loading horoscope data…
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {SIGNS.map((sign) => (
            <div key={sign} className="space-y-1">
              <HoroscopeCard
                record={records[sign] || { sign }}
                onScrape={handleScrapeSign}
                scraping={scraping}
              />
              <button
                onClick={() =>
                  setHistorySign(historySign === sign ? null : sign)
                }
                className="w-full text-xs flex items-center justify-center gap-1 py-0.5 transition-colors"
                style={{ color: "var(--text-faint)" }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.color = "var(--text-muted)")
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.color = "var(--text-faint)")
                }
              >
                <History size={11} />
                {historySign === sign ? "Hide history" : "View history"}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
