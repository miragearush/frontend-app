import { useState } from 'react'
import PropTypes from 'prop-types'

export default function PasswordField({ label, error, hint, id, success, ...rest }) {
  const [visible, setVisible] = useState(false)
  const inputId = id ?? `f-${label.toLowerCase().replace(/\s+/g, '-')}`
  const errorId = `${inputId}-error`
  let borderClass
  if (error) {
    borderClass = 'border-red-600 bg-[#fff5f5] focus:shadow-[0_0_0_3px_rgba(220,38,38,0.15)]'
  } else if (success) {
    borderClass = 'border-green-500 bg-[#f0fdf4] focus:shadow-[0_0_0_3px_rgba(34,197,94,0.15)]'
  } else {
    borderClass = 'border-slate-300'
  }
  const inputClass = [
    'h-[clamp(40px,2.7vw,48px)] w-full rounded border py-[clamp(6px,0.75vw,9px)] pl-[clamp(11px,1.1vw,15px)] pr-10 text-[clamp(13px,1vw,15px)] text-slate-900 outline-none transition-[border-color,box-shadow] placeholder:text-slate-500 focus:border-[#1e7fa8] focus:shadow-[0_0_0_3px_rgba(30,127,168,0.15)] max-[900px]:h-9 max-[900px]:py-[6px] max-[900px]:pl-3 max-[900px]:text-[13px] max-[640px]:h-8 max-[640px]:py-[5px] max-[640px]:text-[12px]',
    borderClass,
  ].join(' ')

  return (
    <div className="mb-2.5 flex flex-col gap-1.5 max-[1024px]:mb-2 max-[900px]:mb-1 max-[640px]:mb-1">
      <label className="text-[clamp(13px,0.95vw,15px)] font-semibold text-slate-900 max-[900px]:text-[12px]" htmlFor={inputId}>{label}</label>
      <div className="relative">
        <input
          id={inputId}
          type={visible ? 'text' : 'password'}
          className={inputClass}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          {...rest}
        />
        <button
          type="button"
          className="absolute right-1.5 top-1/2 inline-flex -translate-y-1/2 items-center justify-center rounded p-1 text-slate-600 hover:text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#1e7fa8] max-[640px]:scale-90"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? 'Hide password' : 'Show password'}
        >
          {visible ? (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M17.94 17.94A10.06 10.06 0 0 1 12 20c-7 0-10-8-10-8a18.54 18.54 0 0 1 5.06-5.94" />
              <path d="M9.9 4.24A10 10 0 0 1 12 4c7 0 10 8 10 8a18.67 18.67 0 0 1-2.16 3.19" />
              <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
              <line x1="2" y1="2" x2="22" y2="22" />
            </svg>
          ) : (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M2 12s3-8 10-8 10 8 10 8-3 8-10 8-10-8-10-8z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          )}
        </button>
      </div>
      {(() => {
        if (error) return <span id={errorId} className="mt-0.5 break-words text-[clamp(11px,0.8vw,12.5px)] leading-[1.3] text-red-600 max-[900px]:text-[10.5px]">{error}</span>
        if (success) return <span className="mt-0.5 break-words text-[clamp(11px,0.8vw,12.5px)] leading-[1.3] text-green-600 max-[900px]:text-[10.5px]">Passwords match</span>
        if (hint) return <span className="mt-0.5 break-words text-[clamp(11px,0.8vw,12.5px)] leading-[1.3] text-slate-600 max-[900px]:text-[10.5px]">{hint}</span>
        return null
      })()}
    </div>
  )
}

PasswordField.propTypes = {
  label: PropTypes.string.isRequired,
  error: PropTypes.string,
  hint: PropTypes.string,
  id: PropTypes.string,
  success: PropTypes.bool,
}
