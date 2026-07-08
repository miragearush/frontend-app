import PropTypes from 'prop-types'

export default function ModalOverlay({ onClose, maxWidth = '520px', children }) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40" onClick={onClose}>
      <div
        className={`relative w-full rounded-xl bg-white p-6 shadow-xl`}
        style={{ maxWidth }}
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  )
}

ModalOverlay.propTypes = {
  onClose: PropTypes.func.isRequired,
  maxWidth: PropTypes.string,
  children: PropTypes.node,
}

export function ModalCloseButton({ onClose }) {
  return (
    <button
      type="button"
      onClick={onClose}
      className="text-[var(--color-muted)] hover:text-[var(--color-text)] p-1"
    >
      <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
        <line x1="18" y1="6" x2="6" y2="18" />
        <line x1="6" y1="6" x2="18" y2="18" />
      </svg>
    </button>
  )
}

ModalCloseButton.propTypes = {
  onClose: PropTypes.func.isRequired,
}
