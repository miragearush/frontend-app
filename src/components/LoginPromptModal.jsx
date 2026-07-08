import { useNavigate } from 'react-router-dom'
import PropTypes from 'prop-types'
import vectorIcon from '../assets/Vector.png'

export default function LoginPromptModal({ onClose }) {
  const navigate = useNavigate()

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="relative w-full max-w-md rounded-lg bg-white p-8 shadow-xl">
        {/* Close */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full text-[var(--color-muted)] hover:bg-gray-100 transition-colors"
        >
          <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        {/* Brand */}
        <div className="mb-5 flex items-center gap-2">
          <img src={vectorIcon} alt="" className="h-7 w-7" style={{ filter: 'brightness(0) saturate(100%) invert(25%) sepia(60%) saturate(700%) hue-rotate(170deg) brightness(95%) contrast(90%)' }} />
          <span className="text-lg font-bold text-[var(--color-primary)]">Travel Agency</span>
        </div>

        <p className="mb-6 text-[15px] font-medium text-[var(--color-text)]">
          To book a tour please sign in or create an account
        </p>

        <button
          onClick={() => { onClose(); navigate('/sign-in') }}
          className="mb-3 w-full rounded-[10px] bg-[var(--color-primary)] py-3 text-sm font-semibold text-white hover:bg-[var(--color-primary-hover)] hover:shadow-md active:scale-[0.98] transition-all"
        >
          Sign in
        </button>

        <button
          onClick={() => { onClose(); navigate('/register') }}
          className="w-full rounded-[10px] border border-[var(--color-primary)] py-3 text-sm font-semibold text-[var(--color-primary)] hover:bg-blue-50 hover:shadow-md active:scale-[0.98] transition-all"
        >
          Create an account
        </button>
      </div>
    </div>
  )
}

LoginPromptModal.propTypes = {
  onClose: PropTypes.func.isRequired,
}