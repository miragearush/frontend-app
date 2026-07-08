import PropTypes from 'prop-types'

export default function StatCard({ label, value, hint, accent = 'blue' }) {
  const accents = {
    blue: 'from-blue-500 to-blue-700',
    green: 'from-emerald-500 to-emerald-700',
    amber: 'from-amber-500 to-amber-600',
    rose: 'from-rose-500 to-rose-700',
    indigo: 'from-indigo-500 to-indigo-700',
  }
  const stripe = accents[accent] || accents.blue
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm relative overflow-hidden">
      <div className={`absolute left-0 top-0 h-full w-1.5 bg-gradient-to-b ${stripe}`} />
      <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">{label}</div>
      <div className="mt-2 text-3xl font-bold text-slate-900">{value}</div>
      {hint && <div className="mt-1 text-xs text-slate-500">{hint}</div>}
    </div>
  )
}

StatCard.propTypes = {
  label: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  hint: PropTypes.string,
  accent: PropTypes.string,
}
