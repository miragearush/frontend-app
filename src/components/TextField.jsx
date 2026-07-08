import PropTypes from 'prop-types'

export default function TextField({ label, error, hint, id, className, ...rest }) {
  const inputId = id ?? `f-${label.toLowerCase().replace(/\s+/g, '-')}`
  const errorId = `${inputId}-error`
  const inputClass = [
    'h-[clamp(40px,2.7vw,48px)] w-full rounded border bg-white py-[clamp(6px,0.75vw,9px)] px-[clamp(11px,1.1vw,15px)] text-[clamp(13px,1vw,15px)] text-slate-900 outline-none transition-[border-color,box-shadow] placeholder:text-slate-500 focus:border-[#1e7fa8] focus:shadow-[0_0_0_3px_rgba(30,127,168,0.15)] max-[900px]:h-9 max-[900px]:py-[6px] max-[900px]:px-3 max-[900px]:text-[13px] max-[640px]:h-8 max-[640px]:py-[5px] max-[640px]:text-[12px]',
    error ? 'border-red-600 bg-[#fff5f5] focus:shadow-[0_0_0_3px_rgba(220,38,38,0.15)]' : 'border-slate-300',
    className ?? '',
  ].join(' ')

  return (
    <div className="mb-2.5 flex flex-col gap-1.5 max-[1024px]:mb-2 max-[900px]:mb-1 max-[640px]:mb-1">
      <label className="text-[clamp(13px,0.95vw,15px)] font-semibold text-slate-900 max-[900px]:text-[12px]" htmlFor={inputId}>{label}</label>
      <input
        id={inputId}
        className={inputClass}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        {...rest}
      />
      {(() => {
        if (error) return <span id={errorId} className="mt-0.5 break-words text-[clamp(11px,0.8vw,12.5px)] leading-[1.3] text-red-600 max-[900px]:text-[10.5px]">{error}</span>
        if (hint) return <span className="mt-0.5 break-words text-[clamp(11px,0.8vw,12.5px)] leading-[1.3] text-slate-600 max-[900px]:text-[10.5px]">{hint}</span>
        return null
      })()}
    </div>
  )
}

TextField.propTypes = {
  label: PropTypes.string.isRequired,
  error: PropTypes.string,
  hint: PropTypes.string,
  id: PropTypes.string,
  className: PropTypes.string,
}
