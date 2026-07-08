// ─────────────────────────────────────────────────────────────────────────────
// Reports Dashboard — matches the provided design mock exactly
// ─────────────────────────────────────────────────────────────────────────────
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import PropTypes from 'prop-types'
import Navbar from '../components/Navbar.jsx'
import { useAuth } from '../auth/AuthContext.jsx'
import { analyzeReport, analyzeUploadedReport, generateTabular, generateWeekly, downloadReport } from '../api/reports.js'

/* ─── date helpers ─────────────────────────────────────────────────────────── */
function getMonday(d) {
  const date = new Date(d)
  const dow = date.getDay()
  date.setDate(date.getDate() - (dow === 0 ? 6 : dow - 1))
  date.setHours(0, 0, 0, 0)
  return date
}
function toISO(d) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}
function parseLocalDate(iso) {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}
function currentWeekStart() { return toISO(getMonday(new Date())) }
function fmtWeekLabel(monISO) {
  if (!monISO) return ''
  const mon = parseLocalDate(monISO)
  const sun = new Date(mon); sun.setDate(mon.getDate() + 6)
  const o = { month: 'short', day: 'numeric', year: 'numeric' }
  return `${mon.toLocaleDateString('en-US', o)} - ${sun.toLocaleDateString('en-US', o)}`
}
function downloadCSV(cols, rows, filename) {
  const lines = [cols.join(','), ...rows.map(r =>
    r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(','))]
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a'); a.href = url; a.download = filename
  document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url)
}

const MONTH_NAMES = ['January','February','March','April','May','June','July',
  'August','September','October','November','December']

/* ─── Week Calendar Picker ─────────────────────────────────────────────────── */
function WeekCalendarPicker({ weekStart, onChange, onClose }) {
  const initial = weekStart ? parseLocalDate(weekStart) : new Date()
  const [viewMonth, setViewMonth] = useState(
    new Date(initial.getFullYear(), initial.getMonth(), 1))
  const selMon = weekStart ? getMonday(parseLocalDate(weekStart)) : null
  const selSun = selMon ? new Date(selMon.getTime() + 6 * 86400000) : null

  const year = viewMonth.getFullYear(), month = viewMonth.getMonth()
  const firstDow = new Date(year, month, 1).getDay()
  const offset = firstDow === 0 ? 6 : firstDow - 1
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const cells = Array(offset).fill(null)
  for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d))

  function pick(day) { onChange(toISO(getMonday(day))); onClose() }
  function isStart(d) { return selMon && toISO(d) === toISO(selMon) }
  function isEnd(d)   { return selSun && toISO(d) === toISO(selSun) }
  function inRange(d) { return selMon && selSun && d > selMon && d < selSun }

  return (
    <div className="absolute top-full left-0 mt-1 z-50 bg-white rounded-xl border border-slate-200 p-4 select-none"
      style={{ boxShadow: '0 8px 32px rgba(15,23,42,.15)', width: 288 }}>
      {/* month nav */}
      <div className="flex items-center justify-between mb-3">
        <button onClick={() => setViewMonth(new Date(year, month - 1, 1))}
          className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500">
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <span className="text-sm font-semibold text-slate-800">{MONTH_NAMES[month]} {year}</span>
        <button onClick={() => setViewMonth(new Date(year, month + 1, 1))}
          className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500">
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
      {/* day-of-week headers */}
      <div className="grid grid-cols-7 mb-1">
        {['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map((d) => (
          <div key={d} className="text-center text-xs font-medium text-slate-500 py-1">{d.charAt(0)}</div>
        ))}
      </div>
      {/* day cells */}
      <div className="grid grid-cols-7">
        {cells.map((day, i) => {
          if (!day) return <div key={`empty-${i}`} className="h-9" />
          const start = isStart(day), end = isEnd(day), mid = inRange(day)
          return (
            <button key={toISO(day)} onClick={() => pick(day)}
              className={['h-9 flex items-center justify-center',
                (start || mid || end) ? 'bg-teal-100' : '',
                start ? 'rounded-l-full' : '',
                end   ? 'rounded-r-full' : '',
              ].join(' ')}>
              <span className={[
                'flex items-center justify-center w-8 h-8 rounded-full text-sm',
                (start || end)
                  ? 'text-white font-bold'
                  : 'text-slate-700 hover:bg-slate-200',
              ].join(' ')}
                style={(start || end) ? { background: '#1a5c6b' } : {}}>
                {day.getDate()}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

WeekCalendarPicker.propTypes = {
  weekStart: PropTypes.string,
  onChange: PropTypes.func.isRequired,
  onClose: PropTypes.func.isRequired,
}

/* ─── Period dropdown trigger ──────────────────────────────────────────────── */
function PeriodDropdown({ weekStart, onSelect }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  useEffect(() => {
    const h = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [])
  return (
    <div ref={ref} className="relative" style={{ flex: '1 1 200px', minWidth: 190 }}>
      <button type="button" onClick={() => setOpen(o => !o)}
        className={['flex w-full items-center justify-between gap-2 rounded-xl border bg-white px-4 py-3 text-sm cursor-pointer transition-colors',
          open ? 'border-[#1a5c6b]' : 'border-slate-300 hover:border-slate-400',
          weekStart ? 'text-slate-800 font-medium' : 'text-slate-400',
        ].join(' ')}>
        <span className="truncate">{weekStart ? fmtWeekLabel(weekStart) : 'Select period'}</span>
        <svg className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`}
          viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
        </svg>
      </button>
      {open && <WeekCalendarPicker weekStart={weekStart} onChange={onSelect} onClose={() => setOpen(false)} />}
    </div>
  )
}

PeriodDropdown.propTypes = {
  weekStart: PropTypes.string,
  onSelect: PropTypes.func.isRequired,
}

/* ─── Custom list dropdown ─────────────────────────────────────────────────── */
function CustomDropdown({ value, placeholder, options, onChange, disabled }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  useEffect(() => {
    const h = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [])
  const selected = options.find(o => o.value === value)
  return (
    <div ref={ref} className="relative" style={{ flex: '1 1 160px', minWidth: 155 }}>
      <button type="button"
        onClick={() => !disabled && setOpen(o => !o)}
        className={['flex w-full items-center justify-between gap-2 rounded-xl border bg-white px-4 py-3 text-sm transition-colors',
          disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer',
          open ? 'border-[#1a5c6b]' : 'border-slate-300 hover:border-slate-400',
          selected ? 'text-slate-800 font-medium' : 'text-slate-400',
        ].join(' ')}>
        <span className="truncate">{selected ? selected.label : placeholder}</span>
        <svg className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`}
          viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
        </svg>
      </button>
      {open && (
        <div className="absolute top-full left-0 mt-1 z-50 bg-white rounded-xl border border-slate-200 overflow-hidden"
          style={{ minWidth: '100%', boxShadow: '0 8px 32px rgba(15,23,42,.15)' }}>
          {options.map(o => (
            <button key={o.value} type="button"
              onClick={() => { onChange(o.value); setOpen(false) }}
              className={['flex w-full items-center px-4 py-3 text-sm hover:bg-slate-50',
                o.value === value ? 'text-[#1a5c6b] font-semibold' : 'text-slate-700',
              ].join(' ')}>
              {o.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

CustomDropdown.propTypes = {
  value: PropTypes.string,
  placeholder: PropTypes.string,
  options: PropTypes.arrayOf(PropTypes.shape({
    value: PropTypes.string.isRequired,
    label: PropTypes.string.isRequired,
  })).isRequired,
  onChange: PropTypes.func.isRequired,
  disabled: PropTypes.bool,
}

/* ─── BulbIcon ─────────────────────────────────────────────────────────────── */
function BulbIcon() {
  return (
    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth={2} style={{ color: '#1a5c6b' }}>
      <path strokeLinecap="round" strokeLinejoin="round"
        d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
    </svg>
  )
}

/* ─── AI Summary ───────────────────────────────────────────────────────────── */
function AiSummary({ analysis, loading, error }) {
  if (loading) {
    return (
      <div className="bg-white rounded-2xl shadow-md p-7 space-y-3">
        <h2 className="text-lg font-bold text-slate-800">AI analysis</h2>
        <p className="text-sm text-slate-500">Analyzing the report with EPAM DIAL…</p>
        <div className="grid gap-3 md:grid-cols-4">
          {[0, 1, 2, 3].map((item) => (
            <div key={item} className="h-20 rounded-2xl bg-slate-100 animate-pulse" />
          ))}
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-white rounded-2xl shadow-md p-7 space-y-2">
        <h2 className="text-lg font-bold text-slate-800">AI analysis</h2>
        <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>
      </div>
    )
  }

  if (!analysis) {
    return (
      <div className="bg-white rounded-2xl shadow-md p-7 space-y-2">
        <h2 className="text-lg font-bold text-slate-800">AI analysis</h2>
        <p className="text-sm text-slate-500">Generate a report to see AI-driven trends, anomalies, risks, and recommendations.</p>
      </div>
    )
  }

  if (analysis.error) {
    return (
      <div className="bg-white rounded-2xl shadow-md p-7 space-y-2">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-slate-800">AI analysis</h2>
          <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">Input issue</span>
        </div>
        <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">{analysis.message || 'Unable to analyze the provided report data.'}</p>
      </div>
    )
  }

  const sections = [
    { title: 'Key trends', items: analysis.keyTrends },
    { title: 'Anomalies', items: analysis.anomalies },
    { title: 'Potential issues', items: analysis.potentialIssues },
    { title: 'Recommendations', items: analysis.recommendations },
  ]
  const metrics = [
    { title: 'Trends', value: analysis.keyTrends.length, tone: 'bg-emerald-100 text-emerald-700' },
    { title: 'Anomalies', value: analysis.anomalies.length, tone: 'bg-amber-100 text-amber-700' },
    { title: 'Issues', value: analysis.potentialIssues.length, tone: 'bg-rose-100 text-rose-700' },
    { title: 'Actions', value: analysis.recommendations.length, tone: 'bg-cyan-100 text-cyan-700' },
  ]
  const maxMetric = Math.max(1, ...metrics.map(metric => metric.value))
  const riskTone = analysis.riskLevel === 'High'
    ? 'bg-rose-100 text-rose-700'
    : analysis.riskLevel === 'Medium'
      ? 'bg-amber-100 text-amber-700'
      : 'bg-emerald-100 text-emerald-700'

  return (
    <div className="bg-white rounded-2xl shadow-md p-7 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-800">AI analysis</h2>
          <p className="mt-1 text-sm text-slate-500">
            Source: {analysis.sourceType === 'UPLOAD' ? 'Uploaded report' : 'Generated report'}
            {analysis.sourceName ? ` • ${analysis.sourceName}` : ''}
          </p>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${riskTone}`}>
          {analysis.riskLevel || 'Unrated'} risk
        </span>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-slate-50 px-5 py-4">
        <p className="text-sm leading-6 text-slate-700">{analysis.summary || 'The model did not return a summary.'}</p>
      </div>

      <div className="grid gap-3 md:grid-cols-4">
        {metrics.map((metric) => (
          <div key={metric.title} className="rounded-2xl border border-slate-200 px-4 py-4">
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm font-semibold text-slate-800">{metric.title}</span>
              <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${metric.tone}`}>{metric.value}</span>
            </div>
            <div className="mt-4 h-2 rounded-full bg-slate-100">
              <div
                className="h-2 rounded-full"
                style={{ width: `${(metric.value / maxMetric) * 100}%`, background: '#1a5c6b' }}
              />
            </div>
          </div>
        ))}
      </div>

      {sections.map((section, index) => (
        <div key={section.title} className={index > 0 ? 'border-t border-slate-100 pt-4' : ''}>
          <div className="flex items-center gap-2 mb-2">
            <BulbIcon />
            <span className="text-sm font-semibold text-slate-800">{section.title}</span>
          </div>
          {!section.items.length ? (
            <p className="text-sm text-slate-400">No items returned for this section.</p>
          ) : (
            <ul className="pl-5 space-y-1.5">
              {section.items.map((item, itemIndex) => (
                <li key={`${section.title}-${itemIndex}`} className="list-disc text-sm text-slate-600 marker:text-slate-400">{item}</li>
              ))}
            </ul>
          )}
        </div>
      ))}
    </div>
  )
}

AiSummary.propTypes = {
  analysis: PropTypes.shape({
    error: PropTypes.string,
    message: PropTypes.string,
    keyTrends: PropTypes.array,
    anomalies: PropTypes.array,
    potentialIssues: PropTypes.array,
    recommendations: PropTypes.array,
    riskLevel: PropTypes.string,
    sourceType: PropTypes.string,
    sourceName: PropTypes.string,
    summary: PropTypes.string,
  }),
  loading: PropTypes.bool,
  error: PropTypes.string,
}

/* ─── Main page ─────────────────────────────────────────────────────────────── */
export default function ReportsDashboardPage() {
  const { user } = useAuth()

  const [reportType, setReportType] = useState('STAFF_PERFORMANCE')
  const [weekStart, setWeekStart]   = useState(currentWeekStart)
  const [location, setLocation]     = useState('__all__')
  const [locationOptions, setLocationOptions] = useState([])

  const [cols, setCols]               = useState([])
  const [rows, setRows]               = useState([])
  const [generated, setGenerated]     = useState(false)
  const [loading, setLoading]         = useState(false)
  const [error, setError]             = useState(null)
  const [aiAnalysis, setAiAnalysis]   = useState(null)
  const [aiLoading, setAiLoading]     = useState(false)
  const [aiError, setAiError]         = useState(null)
  const [uploadedFile, setUploadedFile] = useState(null)

  const [downloadOpen, setDownloadOpen] = useState(false)
  const [dlLoading, setDlLoading]     = useState(false)
  const [reportId, setReportId]       = useState(null)
  const [reportFileName, setReportFileName] = useState(null)
  const [emailWarn, setEmailWarn]       = useState(null)

  const dlRef = useRef(null)

  /* close download dropdown on outside click */
  useEffect(() => {
    const h = e => { if (dlRef.current && !dlRef.current.contains(e.target)) setDownloadOpen(false) }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [])

  const filteredRows = useMemo(() => {
    if (!location || location === '__all__' || reportType !== 'SALES') {
      return rows
    }
    const cityIdx = cols.indexOf('City')
    const cIdx    = cols.indexOf('Country')
    return rows.filter(r => {
      const combined = [cityIdx >= 0 ? r[cityIdx] : '', cIdx >= 0 ? r[cIdx] : '']
        .join(', ').toLowerCase()
      return combined.includes(location.toLowerCase())
    })
  }, [rows, location, reportType, cols])

  const reportTypeOptions = [
    { value: 'STAFF_PERFORMANCE', label: 'Staff performance' },
    { value: 'SALES',             label: 'Sales' },
  ]

  const runAiAnalysis = useCallback(async ({ effectiveWeekStart, file } = {}) => {
    setAiLoading(true)
    setAiError(null)
    try {
      const data = await analyzeReport({
        reportType,
        weekStart: effectiveWeekStart || weekStart || undefined,
        file,
      })
      setAiAnalysis(data)
    } catch (e) {
      setAiAnalysis(null)
      setAiError(e?.response?.data?.message || e.message || 'Failed to analyze report data.')
    } finally {
      setAiLoading(false)
    }
  }, [reportType, weekStart])

  const onGenerate = useCallback(async () => {
    setLoading(true); setError(null); setGenerated(false)
    setAiError(null)
    setAiAnalysis(null)
    setEmailWarn(null)
    try {
      const data = await generateTabular({
        reportType,
        startDate: weekStart || undefined,
      })
      const normalizedWeekStart = data?.weekStart || weekStart
      if (data?.weekStart) {
        // The backend normalizes any selected date to the owning ISO week.
        // Keep the UI anchored to that normalized week so the selector label
        // always matches the actual report period shown in the table.
        setWeekStart(data.weekStart)
      }
      const newCols = data?.reportData?.columns || []
      const newRows = data?.reportData?.rows    || []
      setCols(newCols)
      setRows(newRows)

      /* build location filter options from returned SALES data */
      if (reportType === 'SALES') {
        const cityIdx = newCols.indexOf('City')
        const cIdx    = newCols.indexOf('Country')
        const locs = new Map()
        newRows.forEach(r => {
          const city    = cityIdx >= 0 ? r[cityIdx] : ''
          const country = cIdx    >= 0 ? r[cIdx]    : ''
          if (city) {
            const key = `${city}, ${country}`.replace(/, $/, '').trim()
            locs.set(key.toLowerCase(), key)
          }
        })
        const opts = [{ value: '__all__', label: 'All locations' },
          ...[...locs.entries()].map(([v, l]) => ({ value: v, label: l }))]
        setLocationOptions(opts)
        setLocation(current => current || '__all__')
      } else {
        setLocationOptions([{ value: '__all__', label: 'All locations' }])
        setLocation('__all__')
      }

      setGenerated(true)
      setLoading(false)

      /* generate Excel file for Download button and send email — run in background, don't block UI */
      generateWeekly({ weekStart: data?.weekStart || weekStart || undefined, sendEmail: true })
        .then(weekly => {
          setReportId(weekly.reportId || weekly.id)
          setReportFileName(weekly.fileName)
          if (weekly.emailStatus && weekly.emailStatus !== 'SENT') {
            setEmailWarn(
              weekly.emailError
                ? `Email not sent (${weekly.emailStatus}): ${weekly.emailError}`
                : `Email not sent — status: ${weekly.emailStatus}`
            )
          }
        })
        .catch(emailErr => {
          setEmailWarn(`Email delivery failed: ${emailErr?.response?.data?.message || emailErr?.message || 'Unknown error'}`)
        })

      runAiAnalysis({ effectiveWeekStart: normalizedWeekStart }).catch(() => {})
    } catch (e) {
      setError(e?.response?.data?.message || e.message || 'Failed to generate report.')
      setLoading(false)
    }
  }, [reportType, runAiAnalysis, weekStart])

  const onAnalyzeUpload = useCallback(async () => {
    if (!uploadedFile) {
      setAiAnalysis(null)
      setAiError('Select a report file before starting AI analysis.')
      return
    }
    setAiLoading(true)
    setAiError(null)
    try {
      const data = await analyzeUploadedReport({
        weekStart: weekStart || undefined,
        file: uploadedFile,
      })
      setAiAnalysis(data)
    } catch (e) {
      setAiAnalysis(null)
      setAiError(e?.response?.data?.message || e.message || 'Failed to analyze uploaded report.')
    } finally {
      setAiLoading(false)
    }
  }, [uploadedFile, weekStart])

  // Report is only generated when user clicks the "Generate report" button
  // (removed auto-generate on page load)

  async function onExcel() {
    setDownloadOpen(false)
    if (!reportId) { alert('No Excel file available. Try generating again.'); return }
    setDlLoading(true)
    try { await downloadReport(reportId, reportFileName) }
    finally { setDlLoading(false) }
  }
  function onCSV() {
    setDownloadOpen(false)
    downloadCSV(cols, filteredRows,
      `report-${(reportType || 'report').toLowerCase()}-${weekStart || 'current'}.csv`)
  }
  function onPDF() { setDownloadOpen(false); window.print() }

  return (
    <div className="min-h-screen" style={{ background: 'var(--color-page-bg)' }}>
      <Navbar user={user} activePage="reports" />

      <main className="mx-auto max-w-5xl px-6 py-10 space-y-6 print:py-2">

        {/* ── Generate a report card ── */}
        <div className="bg-white rounded-2xl shadow-md px-8 py-8 print:hidden">
          <h2 className="text-xl font-bold text-slate-800 text-center mb-6">Generate a report</h2>

          <div className="flex flex-wrap items-stretch gap-3">
            {/* 1 — Report type */}
            <CustomDropdown
              value={reportType}
              placeholder="Select report type"
              options={reportTypeOptions}
              onChange={v => {
                setReportType(v)
                setGenerated(false)
                setAiAnalysis(null)
                setAiError(null)
              }}
            />

            {/* 2 — Period (calendar picker) */}
            <PeriodDropdown
              weekStart={weekStart}
              onSelect={value => {
                setWeekStart(value)
                setGenerated(false)
                setAiAnalysis(null)
                setAiError(null)
              }}
            />

            {/* 3 — Location */}
            <CustomDropdown
              value={location}
              placeholder="Select location"
              options={locationOptions.length ? locationOptions : [{ value: '__all__', label: 'All locations' }]}
              onChange={setLocation}
            />

            {/* Generate button */}
            <button type="button" onClick={onGenerate} disabled={loading}
              className="rounded-xl px-7 py-3 text-sm font-bold text-white whitespace-nowrap transition-opacity disabled:opacity-60 hover:opacity-90"
              style={{ background: '#1a5c6b', minWidth: 160 }}>
              {loading ? 'Generating…' : 'Generate report'}
            </button>
          </div>

          {error && (
            <p className="mt-4 rounded-lg bg-rose-50 px-4 py-2 text-sm text-rose-600">{error}</p>
          )}
          {emailWarn && (
            <p className="mt-2 rounded-lg bg-amber-50 px-4 py-2 text-sm text-amber-700">{emailWarn}</p>
          )}
        </div>

        {/* ── Report table ── */}
        {generated && (
            <div className="bg-white rounded-2xl shadow-md overflow-hidden">
              <div className="px-7 pt-6 pb-2">
                <h2 className="text-xl font-bold text-slate-800">Report</h2>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-white">
                      {cols.map((c) => (
                        <th key={c}
                          className="px-4 py-3 text-left text-xs font-semibold text-slate-600 whitespace-nowrap"
                          title={c}>
                          <span className="inline-block max-w-[120px] overflow-hidden text-ellipsis whitespace-nowrap align-bottom">{c}</span>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {!filteredRows.length ? (
                      <tr>
                        <td colSpan={cols.length || 1} className="px-4 py-10 text-center text-slate-400 text-sm">
                          No data found for this period.
                          {' '}Tip: call <code className="bg-slate-100 rounded px-1">/admin/replay-booking-events</code> then try again.
                        </td>
                      </tr>
                    ) : filteredRows.map((r, i) => (
                      <tr key={`row-${r[0]}-${i}`} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                        {r.map((v, j) => (
                          <td key={cols[j] || j} className="px-4 py-3 whitespace-nowrap text-slate-700">{String(v)}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Download row */}
              <div className="px-7 py-4 flex justify-end border-t border-slate-100 print:hidden" ref={dlRef}>
                <div className="relative">
                  <button onClick={() => setDownloadOpen(o => !o)}
                    className="flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 shadow-sm">
                    {dlLoading ? 'Preparing…' : 'Download'}
                    <svg className={`h-4 w-4 text-slate-500 transition-transform ${downloadOpen ? 'rotate-180' : ''}`}
                      viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                  </button>

                  {downloadOpen && (
                    <div className="absolute right-0 bottom-12 w-44 rounded-xl border border-slate-200 bg-white overflow-hidden z-50"
                      style={{ boxShadow: '0 8px 32px rgba(15,23,42,.15)' }}>
                      <button onClick={onPDF}
                        className="flex w-full items-center px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50">
                        Download PDF
                      </button>
                      <button onClick={onExcel} disabled={dlLoading}
                        className="flex w-full items-center px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 disabled:opacity-50">
                        Download Excel
                      </button>
                      <button onClick={onCSV}
                        className="flex w-full items-center px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50">
                        Download CSV
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
        )}

        <div className="bg-white rounded-2xl shadow-md p-6 print:hidden">
          <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-4 py-4">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-sm font-semibold text-slate-800">Upload an existing report for AI analysis</p>
                <p className="text-xs text-slate-500">Supported files: .csv, .txt, .json, .xlsx, .xls</p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <label className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 cursor-pointer hover:bg-slate-50">
                  <input
                    type="file"
                    accept=".csv,.txt,.json,.xlsx,.xls"
                    className="hidden"
                    onChange={event => {
                      const nextFile = event.target.files?.[0] || null
                      setUploadedFile(nextFile)
                      setAiAnalysis(null)
                      setAiError(null)
                    }}
                  />
                  {uploadedFile ? 'Change file' : 'Choose file'}
                </label>
                <button
                  type="button"
                  onClick={onAnalyzeUpload}
                  disabled={aiLoading}
                  className="rounded-xl px-5 py-2.5 text-sm font-bold text-white transition-opacity disabled:opacity-60 hover:opacity-90"
                  style={{ background: '#1a5c6b' }}>
                  {aiLoading ? 'Analyzing…' : 'Analyze upload'}
                </button>
              </div>
            </div>
            <p className="mt-3 text-sm text-slate-500">{uploadedFile ? `Selected file: ${uploadedFile.name}` : 'No file selected.'}</p>
          </div>
        </div>

        {(generated || aiLoading || aiError || aiAnalysis) && (
          <AiSummary analysis={aiAnalysis} loading={aiLoading} error={aiError} />
        )}
      </main>

      <style>{`
        @media print {
          header, .print\\:hidden { display: none !important; }
          body { background: white !important; }
        }
      `}</style>
    </div>
  )
}

