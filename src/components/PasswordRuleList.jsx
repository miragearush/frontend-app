import PropTypes from 'prop-types'

const ITEMS = [
  { key: 'capital',     label: 'At least one uppercase letter required' },
  { key: 'lowercase',   label: 'At least one lowercase letter required' },
  { key: 'number',      label: 'At least one number required' },
  { key: 'special',     label: 'At least one special character required' },
  { key: 'length',      label: 'Password must be 8-16 characters long' },
]

export default function PasswordRuleList({ rules, isTyping }) {
  return (
    <ul className="my-0 mb-0.5 grid list-none gap-px p-0 max-[640px]:mb-0" aria-label="Password requirements">
      {ITEMS.map(({ key, label }) => {
        const ok = rules[key]
        let itemClass
        if (ok) {
          itemClass = 'text-green-600'
        } else if (isTyping) {
          itemClass = 'text-red-600'
        } else {
          itemClass = 'text-slate-600'
        }

        return (
          <li key={key} className={`flex items-center gap-1 text-[11px] leading-[1.3] max-[900px]:text-[10.5px] max-[640px]:text-[10px] ${itemClass}`}>
            <span className="inline-flex h-[15px] w-[15px] flex-[0_0_15px] items-center justify-center max-[640px]:h-3.5 max-[640px]:w-3.5 max-[640px]:flex-[0_0_14px]" aria-hidden="true">
              {ok ? (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              ) : (
                <svg width="6" height="6" viewBox="0 0 6 6" aria-hidden="true">
                  <circle cx="3" cy="3" r="3" fill="currentColor" />
                </svg>
              )}
            </span>
            {label}
          </li>
        )
      })}
    </ul>
  )
}

PasswordRuleList.propTypes = {
  rules: PropTypes.object.isRequired,
  isTyping: PropTypes.bool,
}
