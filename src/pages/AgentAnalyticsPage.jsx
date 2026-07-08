import { useCallback, useEffect, useState } from 'react'
import Navbar from '../components/Navbar.jsx'
import { useAuth } from '../auth/AuthContext.jsx'
import { generateTabular } from '../api/reports.js'

function pct(v) {
  if (v == null || v === '') return ''
  return String(v)
}

export default function AgentAnalyticsPage() {
  const { user } = useAuth()
  const [rows, setRows] = useState([])
  const [cols, setCols] = useState([])
  const [period, setPeriod] = useState({ weekStart: '', weekEnd: '' })
  const [loading, setLoading] = useState(true)
  const [startDate, setStartDate] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const data = await generateTabular({ reportType: 'STAFF_PERFORMANCE', startDate: startDate || undefined })
      setCols(data?.reportData?.columns || [])
      setRows(data?.reportData?.rows || [])
      setPeriod({ weekStart: data.weekStart, weekEnd: data.weekEnd })
    } finally { setLoading(false) }
  }, [startDate])
  useEffect(() => {
    const timerId = window.setTimeout(() => {
      load()
    }, 0)
    return () => window.clearTimeout(timerId)
  }, [load])

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar user={user} activePage="reports" />
      <main className="mx-auto max-w-7xl px-6 py-8 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Travel Agent Performance</h1>
            <p className="text-sm text-slate-600">Reporting period: {period.weekStart} → {period.weekEnd}</p>
          </div>
          <div className="flex items-center gap-2">
            <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm" />
            <button onClick={load} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">
              Refresh
            </button>
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-600">
              <tr>{cols.map((c, i) => <th key={`col-${c}-${i}`} className="px-3 py-2.5 text-left whitespace-nowrap">{c}</th>)}</tr>
            </thead>
            <tbody>
              {loading && <tr><td colSpan={cols.length || 1} className="px-3 py-6 text-center text-slate-500">Loading…</td></tr>}
              {!loading && !rows.length && <tr><td colSpan={cols.length || 1} className="px-3 py-6 text-center text-slate-500">No agent data for this week</td></tr>}
              {rows.map((r, ri) => (
                <tr key={`row-${r[0] || ri}`} className="border-t border-slate-100">
                  {r.map((v, j) => <td key={`cell-${r[0] || ri}-${j}`} className="px-3 py-2 whitespace-nowrap">{pct(v)}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  )
}
