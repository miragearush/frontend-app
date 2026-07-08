import { useEffect, useRef, useState } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { confirmEmailChange } from '../api/users.js'
import { useAuth } from '../auth/AuthContext.jsx'
import Navbar from '../components/Navbar.jsx'

export default function EmailConfirmPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { logout } = useAuth()
  const [status, setStatus] = useState('loading') // loading | success | error
  const [message, setMessage] = useState('')
  const calledRef = useRef(false)

  useEffect(() => {
    if (calledRef.current) return
    calledRef.current = true

    const token = searchParams.get('token')
    if (!token) {
      setStatus('error')
      setMessage('Invalid confirmation link. No token provided.')
      return
    }

    confirmEmailChange(token)
      .then((data) => {
        setStatus('success')
        setMessage(data.message || 'Your email has been updated successfully.')
        // Log out the user so they must sign in with the new email
        logout()
        // Redirect to sign-in with success state for toast
        navigate('/sign-in', { replace: true, state: { emailConfirmed: true } })
      })
      .catch((err) => {
        setStatus('error')
        setMessage(err.message || err.error || 'Invalid or expired confirmation link.')
        // Log out and redirect to sign-in with error state
        logout()
        navigate('/sign-in', { replace: true, state: { emailConfirmFailed: true, emailConfirmError: err.message || err.error || 'Invalid or expired confirmation link.' } })
      })
  }, [searchParams, logout, navigate])

  return (
    <div className="min-h-screen bg-[var(--color-page-bg)]">
      <Navbar />
      <div className="mx-auto max-w-md px-6 py-20">
        <div className="rounded-xl bg-white p-8 shadow-sm text-center">
          {status === 'loading' && (
            <>
              <h2 className="text-xl font-bold text-[var(--color-text)] mb-4">Confirming your email...</h2>
              <p className="text-[var(--color-muted)]">Please wait while we verify your email change.</p>
            </>
          )}

          {status === 'success' && (
            <>
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
                <svg className="h-8 w-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h2 className="text-xl font-bold text-[var(--color-text)] mb-4">Email confirmed!</h2>
              <p className="text-[15px] text-[var(--color-text)] mb-2">{message}</p>
              <p className="text-[13px] text-[var(--color-muted)] mb-6">Redirecting to sign-in page...</p>
              <button
                onClick={() => navigate('/sign-in')}
                className="rounded-lg bg-[var(--color-primary)] px-6 py-2 text-sm font-semibold text-white hover:bg-[var(--color-primary-hover)] transition-colors"
              >
                Sign in with new email
              </button>
            </>
          )}

          {status === 'error' && (
            <>
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
                <svg className="h-8 w-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </div>
              <h2 className="text-xl font-bold text-[var(--color-text)] mb-4">Confirmation failed</h2>
              <p className="text-[15px] text-red-600 mb-6">{message}</p>
              <button
                onClick={() => navigate('/sign-in')}
                className="rounded-lg bg-[var(--color-primary)] px-6 py-2 text-sm font-semibold text-white hover:bg-[var(--color-primary-hover)] transition-colors"
              >
                Go to Sign in
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
