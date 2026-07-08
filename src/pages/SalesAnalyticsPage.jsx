import { useCallback, useEffect, useState } from 'react'
import Navbar from '../components/Navbar.jsx'
import { useAuth } from '../auth/AuthContext.jsx'
import { generateTabular } from '../api/reports.js'

export default function SalesAnalyticsPage() {
  const { user } = useAuth()
  const [rows, setRows] = useState([])
  const [cols, setCols] = useState([])
  const [period, setPeriod] = useState({ weekStart: '', weekEnd: '' })
  const [loading, setLoading] = useState(true)
  const [startDate, setStartDate] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const data = await generateTabular({ reportType: 'SALES', startDate: startDate || undefined })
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
            <h1 className="text-2xl font-bold text-slate-900">Sales Statistics</h1>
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
              <tr>{cols.map((c) => <th key={c} className="px-3 py-2.5 text-left whitespace-nowrap">{c}</th>)}</tr>
            </thead>
            <tbody>
              {loading && <tr><td colSpan={cols.length || 1} className="px-3 py-6 text-center text-slate-500">Loading…</td></tr>}
              {!loading && !rows.length && <tr><td colSpan={cols.length || 1} className="px-3 py-6 text-center text-slate-500">No sales data for this week</td></tr>}
              {rows.map((r, i) => (
                <tr key={`row-${r[0]}-${i}`} className="border-t border-slate-100">
                  {r.map((v, j) => <td key={cols[j] || j} className="px-3 py-2 whitespace-nowrap">{String(v)}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  )
}
