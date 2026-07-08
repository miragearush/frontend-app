import { useCallback, useEffect, useState } from 'react'
import Navbar from '../components/Navbar.jsx'
import { useAuth } from '../auth/AuthContext.jsx'
import StatusBadge from '../components/reports/StatusBadge.jsx'
import { downloadReport, fetchHistory, resendReport } from '../api/reports.js'

function fmtBytes(v) {
  if (!v) return '—'
  if (v > 1024 * 1024) return (v / 1024 / 1024).toFixed(1) + ' MB'
  return (v / 1024).toFixed(1) + ' KB'
}

export default function ReportsHistoryPage() {
  const { user } = useAuth()
  const [page, setPage] = useState(0)
  const [size] = useState(20)
  const [search, setSearch] = useState('')
  const [data, setData] = useState({ content: [], totalElements: 0, totalPages: 0 })
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState(null)
  const [toast, setToast] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    try { setData(await fetchHistory({ page, size })) }
    finally { setLoading(false) }
  }, [page, size])

  useEffect(() => {
    const timerId = window.setTimeout(() => {
      load()
    }, 0)
    return () => window.clearTimeout(timerId)
  }, [load])

  const filtered = data.content.filter(r => {
    if (!search) return true
    const s = search.toLowerCase()
    return (r.fileName || '').toLowerCase().includes(s)
        || (r.reportType || '').toLowerCase().includes(s)
        || (r.reportId || '').toLowerCase().includes(s)
  })

  async function onDownload(r) {
    setBusyId(r.reportId)
    try { await downloadReport(r.reportId, r.fileName) }
    catch (e) { setToast({ kind: 'error', msg: e?.response?.data?.message || e.message }) }
    finally { setBusyId(null); setTimeout(() => setToast(null), 4000) }
  }
  async function onResend(r) {
    setBusyId(r.reportId)
    try {
      await resendReport(r.reportId)
      setToast({ kind: 'success', msg: 'Resend triggered' })
      load()
    } catch (e) {
      setToast({ kind: 'error', msg: e?.response?.data?.message || e.message })
    } finally { setBusyId(null); setTimeout(() => setToast(null), 4000) }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar user={user} activePage="reports" />
      <main className="mx-auto max-w-7xl px-6 py-8 space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-slate-900">Report History</h1>
          <input
            value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search by file, type, id"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
          />
        </div>

        {toast && <div className={`rounded-md p-3 text-sm ${toast.kind === 'success' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>{toast.msg}</div>}

        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-600">
              <tr>
                <th className="px-4 py-3 text-left">Generated At</th>
                <th className="px-4 py-3 text-left">Type</th>
                <th className="px-4 py-3 text-left">Week</th>
                <th className="px-4 py-3 text-left">File</th>
                <th className="px-4 py-3 text-left">Size</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-left">Email</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading && <tr><td colSpan={8} className="px-4 py-6 text-center text-slate-500">Loading…</td></tr>}
              {!loading && !filtered.length && <tr><td colSpan={8} className="px-4 py-6 text-center text-slate-500">No reports yet</td></tr>}
              {filtered.map(r => (
                <tr key={r.reportId} className="border-t border-slate-100">
                  <td className="px-4 py-2.5">{r.generatedAt ? new Date(r.generatedAt).toLocaleString() : '—'}</td>
                  <td className="px-4 py-2.5">{r.reportType}</td>
                  <td className="px-4 py-2.5">{r.reportWeekStart} → {r.reportWeekEnd}</td>
                  <td className="px-4 py-2.5">{r.fileName || '—'}</td>
                  <td className="px-4 py-2.5">{fmtBytes(r.sizeBytes)}</td>
                  <td className="px-4 py-2.5"><StatusBadge status={r.reportStatus} /></td>
                  <td className="px-4 py-2.5"><StatusBadge status={r.emailStatus} /><div className="text-xs text-slate-500">attempts: {r.emailAttempts}</div></td>
                  <td className="px-4 py-2.5 text-right whitespace-nowrap">
                    <button onClick={() => onDownload(r)} disabled={busyId === r.reportId}
                      className="mr-2 rounded-md bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50">Download</button>
                    <button onClick={() => onResend(r)} disabled={busyId === r.reportId}
                      className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50">Resend</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between text-sm text-slate-600">
          <span>{data.totalElements} reports</span>
          <div className="flex gap-2">
            <button disabled={page <= 0} onClick={() => setPage(p => Math.max(0, p - 1))}
              className="rounded border border-slate-300 bg-white px-3 py-1.5 disabled:opacity-40">Prev</button>
            <span className="px-2 py-1.5">Page {page + 1} / {Math.max(1, data.totalPages)}</span>
            <button disabled={page + 1 >= data.totalPages} onClick={() => setPage(p => p + 1)}
              className="rounded border border-slate-300 bg-white px-3 py-1.5 disabled:opacity-40">Next</button>
          </div>
        </div>
      </main>
    </div>
  )
}
