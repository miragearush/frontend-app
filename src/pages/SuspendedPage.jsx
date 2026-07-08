import { useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.jsx'

export default function SuspendedPage() {
  const navigate = useNavigate()
  const { logout } = useAuth()

  const handleBackToLogin = () => {
    logout()
    navigate('/sign-in', { replace: true })
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--color-page-bg)] px-4">
      <div className="w-full max-w-md rounded-md border border-red-200 bg-white p-10 text-center shadow-lg">
        {/* Icon */}
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-red-100">
          <svg className="h-10 w-10 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
          </svg>
        </div>

        <h1 className="mb-3 text-2xl font-bold text-gray-900">Account Suspended</h1>
        <p className="mb-8 text-sm leading-relaxed text-gray-600">
          Your services have been suspended. Kindly contact the admin for further information.
        </p>

        <button
          onClick={handleBackToLogin}
          className="rounded bg-[var(--color-primary)] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[var(--color-primary-hover)] transition-colors"
        >
          Back to Sign In
        </button>
      </div>
    </div>
  )
}

