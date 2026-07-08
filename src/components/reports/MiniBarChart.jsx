import PropTypes from 'prop-types'

/**
 * Lightweight SVG bar chart (no external dependency).
 * Props: data: [{ label, value }], height, color, formatter
 */
export default function MiniBarChart({ data = [], height = 160, color = '#2563eb', formatter }) {
  if (!data.length) return <div className="text-sm text-slate-500">No data</div>
  const width = Math.max(360, data.length * 60)
  const max = Math.max(...data.map(d => d.value), 1)
  const barW = width / data.length - 12
  const fmt = formatter || ((v) => v.toLocaleString())
  return (
    <svg viewBox={`0 0 ${width} ${height + 30}`} className="w-full max-h-72">
      {data.map((d, i) => {
        const h = (d.value / max) * height
        const x = i * (barW + 12) + 6
        const y = height - h
        return (
          <g key={`bar-${d.label}-${i}`}>
            <rect x={x} y={y} width={barW} height={h} rx="4" fill={color} opacity="0.85" />
            <text x={x + barW / 2} y={y - 4} fontSize="10" textAnchor="middle" fill="#334155">
              {fmt(d.value)}
            </text>
            <text x={x + barW / 2} y={height + 18} fontSize="10" textAnchor="middle" fill="#64748b">
              {d.label}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

MiniBarChart.propTypes = {
  data: PropTypes.arrayOf(PropTypes.shape({ label: PropTypes.string, value: PropTypes.number })),
  height: PropTypes.number,
  color: PropTypes.string,
  formatter: PropTypes.func,
}
