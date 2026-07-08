import { useEffect } from 'react'
import PropTypes from 'prop-types'

export default function Toast({ title, message, onClose, autoDismissMs = 5000 }) {
  useEffect(() => {
    if (!autoDismissMs) return
    const id = window.setTimeout(onClose, autoDismissMs)
    return () => window.clearTimeout(id)
  }, [autoDismissMs, onClose])

  const isError = title?.toLowerCase() === 'error'
  const borderColor = isError ? 'border-l-red-600' : 'border-l-green-600'
  const iconColor = isError ? 'text-red-600' : 'text-green-600'

  return (
    <output className={`fixed right-6 top-6 z-[1000] flex min-w-[300px] max-w-[420px] items-start gap-3 rounded-xl border-l-4 ${borderColor} bg-white px-4 py-3.5 shadow-[0_8px_24px_rgba(15,23,42,0.14)] animate-[toast-in_180ms_ease-out] max-[480px]:left-3 max-[480px]:right-3 max-[480px]:min-w-0 max-[480px]:max-w-none`}>
      {isError ? (
        <svg className={`mt-0.5 h-5 w-5 flex-[0_0_20px] ${iconColor}`} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="10" />
          <line x1="15" y1="9" x2="9" y2="15" />
          <line x1="9" y1="9" x2="15" y2="15" />
        </svg>
      ) : (
        <svg className={`mt-0.5 h-5 w-5 flex-[0_0_20px] ${iconColor}`} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="10" />
          <polyline points="8 12 11 15 16 9" />
        </svg>
      )}
      <div>
        <div className="mb-0.5 text-[13px] font-bold">{title}</div>
        <div className="text-xs leading-[1.4] text-slate-500">{message}</div>
      </div>
      <button className="ml-auto border-0 bg-transparent p-0.5 text-slate-500" onClick={onClose} aria-label="Dismiss">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      </button>
    </output>
  )
}

Toast.propTypes = {
  title: PropTypes.string,
  message: PropTypes.string,
  onClose: PropTypes.func.isRequired,
  autoDismissMs: PropTypes.number,
}
