import PropTypes from 'prop-types'

const STATUSES = {
  SENT:      { bg: 'bg-emerald-100', text: 'text-emerald-700' },
  PENDING:   { bg: 'bg-amber-100',   text: 'text-amber-700' },
  FAILED:    { bg: 'bg-rose-100',    text: 'text-rose-700' },
  SKIPPED:   { bg: 'bg-slate-100',   text: 'text-slate-600' },
  COMPLETED: { bg: 'bg-emerald-100', text: 'text-emerald-700' },
}

export default function StatusBadge({ status }) {
  const c = STATUSES[status] || { bg: 'bg-slate-100', text: 'text-slate-600' }
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${c.bg} ${c.text}`}>
      {status || 'UNKNOWN'}
    </span>
  )
}

StatusBadge.propTypes = {
  status: PropTypes.string,
}
