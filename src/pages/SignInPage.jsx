import { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import SplitLayout from '../components/SplitLayout.jsx'
import TextField from '../components/TextField.jsx'
import PasswordField from '../components/PasswordField.jsx'
import Toast from '../components/Toast.jsx'
import { signIn } from '../api/auth.js'
import { useAuth } from '../auth/AuthContext.jsx'

export default function SignInPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const { loginWith } = useAuth()
  const state = location.state ?? {}

  const [showToast, setShowToast] = useState(Boolean(state.justRegistered) || Boolean(state.passwordReset) || Boolean(state.emailConfirmed) || Boolean(state.emailConfirmFailed))

  const getToastTitle = () => {
    if (state.emailConfirmed) return 'Success'
    if (state.emailConfirmFailed) return 'Error'
    if (state.passwordReset) return 'Success'
    return 'Congratulations'
  }
  const toastTitle = getToastTitle()

  const getToastMessage = () => {
    if (state.emailConfirmed) return 'Your email has been updated successfully. Please sign in with your new email.'
    if (state.emailConfirmFailed) return state.emailConfirmError || 'Email confirmation failed. The link may be invalid or expired.'
    if (state.passwordReset) return 'Your password has been successfully changed.'
    return 'Your account has been created successfully. Please sign in with the details.'
  }
  const toastMessage = getToastMessage()
  const [email, setEmail] = useState(state.email ?? '')
  const [password, setPassword] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [formError, setFormError] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [lockedUntil, setLockedUntil] = useState(null)
  const [lockMessage, setLockMessage] = useState('')
  const [lockSecondsLeft, setLockSecondsLeft] = useState(0)

  // Clear navigation state so back-navigation doesn't re-fill fields
  useEffect(() => {
    if (location.state) {
      navigate(location.pathname, { replace: true, state: null })
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!lockedUntil) {
      setLockSecondsLeft(0)
      return
    }

    const computeSecondsLeft = () => {
      const seconds = Math.max(0, Math.ceil((lockedUntil.getTime() - Date.now()) / 1000))
      setLockSecondsLeft(seconds)
      if (seconds === 0) {
        setLockedUntil(null)
        setLockMessage('')
      }
    }

    computeSecondsLeft()
    const timer = setInterval(computeSecondsLeft, 1000)
    return () => clearInterval(timer)
  }, [lockedUntil])

  function validateFieldLive(field, value) {
    switch (field) {
      case 'email':
        if (!value.trim()) return 'Email address is required. Please enter your email to continue'
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'Enter a valid email address'
        return null
      case 'password':
        if (!value) return 'Password is required. Please enter your password to continue.'
        return null
      default:
        return null
    }
  }

  function handleEmailChange(e) {
    const value = e.target.value
    setEmail(value)

    if (lockedUntil && lockedUntil.getTime() > Date.now()) {
      return
    }

    const err = validateFieldLive('email', value)
    setFieldErrors((prev) => {
      const next = { ...prev }
      if (err) next.email = err
      else delete next.email
      return next
    })
  }

  function handlePasswordChange(e) {
    const value = e.target.value
    setPassword(value)

    if (lockedUntil && lockedUntil.getTime() > Date.now()) {
      return
    }

    const err = validateFieldLive('password', value)
    setFieldErrors((prev) => {
      const next = { ...prev }
      if (err) next.password = err
      else delete next.password
      return next
    })
  }

  function validateClient() {
    const errs = {}
    if (!email.trim()) errs.email = 'Email address is required. Please enter your email to continue'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      errs.email = 'Enter a valid email address'
    if (!password) errs.password = 'Password is required. Please enter your password to continue.'
    return errs
  }

  function getRedirectPath(role) {
    if (role === 'TRAVEL_AGENT') return '/bookings'
    return '/'
  }

  function parseLockDate(raw) {
    const normalizedRaw = raw && !raw.endsWith('Z') ? raw + 'Z' : raw
    const parsedLockDate = raw ? new Date(normalizedRaw) : null
    const fallbackLockDate = new Date(Date.now() + 15 * 60 * 1000)
    const isValid = parsedLockDate && !Number.isNaN(parsedLockDate.getTime()) && parsedLockDate.getTime() > Date.now()
    return isValid ? parsedLockDate : fallbackLockDate
  }

  function handleSignInError(err) {
    console.error('[sign-in] failed', err)
    if (err.status === 403) {
      navigate('/suspended', { replace: true })
      return
    }
    if (err.status === 423) {
      setLockedUntil(parseLockDate(err.lockedUntil))
      setLockMessage(err.message || 'Your account is temporarily locked due to multiple failed login attempts.')
      return
    }
    const message = err.message || err.error || 'Incorrect email or password. Try again or create an account.'
    setFieldErrors({ email: message, password: message })
    setFormError(null)
  }

  async function onSubmit(e) {
    e.preventDefault()
    setFormError(null)
    setFieldErrors({})

    if (lockedUntil && lockedUntil.getTime() > Date.now()) {
      return
    }

    const errs = validateClient()
    if (Object.keys(errs).length) {
      setFieldErrors(errs)
      return
    }
    setSubmitting(true)
    try {
      const data = await signIn({ email: email.trim(), password })
      await loginWith(data)
      navigate(getRedirectPath(data.role), { replace: true })
    } catch (err) {
      handleSignInError(err)
    } finally {
      setSubmitting(false)
    }
  }

  const isLocked = lockedUntil && lockSecondsLeft > 0

  return (
    <SplitLayout page="signin">
      {showToast && (
        <Toast
          title={toastTitle}
          message={toastMessage}
          onClose={() => setShowToast(false)}
        />
      )}

      <div className="-mt-2 mb-1 text-[clamp(10px,0.8vw,12px)] font-semibold uppercase tracking-[0.08em] text-slate-600 max-[900px]:text-[9px]">WELCOME BACK</div>
      <h1 className="mb-4 text-[clamp(22px,2vw,30px)] font-bold max-[900px]:text-[24px] max-[640px]:text-[21px]">Sign in to your account</h1>

      {isLocked && (
        <div className="mb-3 rounded border border-red-200 bg-red-50 px-3 py-2.5 text-[clamp(12px,0.85vw,13px)] leading-[1.4] text-red-700" role="alert">
          {lockMessage}<br />Please try again later.
        </div>
      )}

      <form onSubmit={onSubmit} noValidate>
        <TextField
          label="Email"
          type="email"
          placeholder="Enter your email"
          hint="e.g. username@domain.com"
          autoComplete="email"
          value={email}
          onChange={handleEmailChange}
          error={fieldErrors.email}
        />
        <PasswordField
          label="Password"
          placeholder="Enter your password"
          autoComplete="current-password"
          value={password}
          onChange={handlePasswordChange}
          error={fieldErrors.password}
        />
        <div className="mb-3.5 mt-[-2px] text-[clamp(12px,0.9vw,14px)] max-[900px]:text-[11px]">
          <Link className="font-medium text-[#1e7fa8] hover:underline" to="/forgot-password">Forgot password?</Link>
        </div>
        <button
          className="mt-1 h-[clamp(40px,2.7vw,46px)] w-full rounded border-0 bg-[#1e7fa8] text-[clamp(12px,0.95vw,15px)] font-semibold text-white transition-colors hover:bg-[#196a8e] disabled:cursor-not-allowed disabled:bg-[#90bfd4] max-[900px]:h-10 max-[900px]:text-[12px] max-[640px]:h-9 max-[640px]:text-[11px]"
          type="submit"
          disabled={submitting || isLocked || !email.trim() || !password}
        >
          {submitting ? 'Signing in…' : 'Sign in'}
        </button>
        {formError && <div className="mt-2 break-words text-[11px] leading-[1.25] text-red-600" role="alert">{formError}</div>}
      </form>

      <div className="mt-2.5 text-center text-[clamp(12px,0.9vw,14px)] text-slate-600 max-[900px]:text-[11px] max-[640px]:text-[10px]">
        Don&rsquo;t have an account? <Link className="font-semibold text-[#1e7fa8] hover:underline" to="/register">Create an account</Link>
      </div>

      {/* Social Login Divider */}
      <div className="mt-4 flex items-center gap-3">
        <div className="h-px flex-1 bg-slate-300" />
        <span className="text-[clamp(11px,0.8vw,13px)] font-medium text-slate-500">OR</span>
        <div className="h-px flex-1 bg-slate-300" />
      </div>

      {/* Google Login Button */}
      <button
        type="button"
        onClick={() => { window.location.href = import.meta.env.VITE_GOOGLE_AUTH_URL || `${import.meta.env.VITE_API_BASE_URL || ''}/api/auth/google` }}
        className="mt-3 flex h-[clamp(40px,2.7vw,46px)] w-full items-center justify-center gap-2.5 rounded border border-slate-300 bg-white text-[clamp(12px,0.9vw,14px)] font-medium text-slate-700 transition-colors hover:bg-slate-50 max-[900px]:h-10 max-[640px]:h-9"
      >
        <svg width="18" height="18" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#34A853" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#FBBC05" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>
        Continue with Google
      </button>
    </SplitLayout>
  )
}
