import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import SplitLayout from '../components/SplitLayout.jsx'
import TextField from '../components/TextField.jsx'
import { verifyRegistrationCode, resendRegistrationCode } from '../api/auth.js'

const RESEND_COOLDOWN = 59 // seconds

export default function VerifyEmailPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const email = location.state?.email ?? ''

  const [code, setCode] = useState('')
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [resendSeconds, setResendSeconds] = useState(RESEND_COOLDOWN)
  const [resendSuccess, setResendSuccess] = useState(false)
  const resendTimerRef = useRef(null)

  // Redirect to register if no email in state
  useEffect(() => {
    if (!email) {
      navigate('/register', { replace: true })
    }
  }, [email, navigate])

  function startResendTimer() {
    setResendSeconds(RESEND_COOLDOWN)
    setResendSuccess(false)
    clearInterval(resendTimerRef.current)
    resendTimerRef.current = setInterval(() => {
      setResendSeconds((s) => {
        if (s <= 1) {
          clearInterval(resendTimerRef.current)
          return 0
        }
        return s - 1
      })
    }, 1000)
  }

  useEffect(() => {
    startResendTimer()
    return () => clearInterval(resendTimerRef.current)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  async function handleVerify(e) {
    e.preventDefault()
    setError(null)
    if (!code.trim()) {
      setError('Verification code is required.')
      return
    }
    setSubmitting(true)
    try {
      await verifyRegistrationCode({ email, verificationCode: code.trim() })
      navigate('/setup-password', {
        state: { email },
      })
    } catch (err) {
      setError(err.error || err.message || 'Invalid or expired verification code.')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleResend() {
    if (resendSeconds > 0) return
    setError(null)
    try {
      await resendRegistrationCode(email)
      setResendSuccess(true)
      startResendTimer()
    } catch (err) {
      setError(err.error || err.message || 'Failed to resend verification code.')
    }
  }

  const maskedEmail = email
    ? email.replace(/^(.{2})(.*)(@.*)$/, (_, a, b, c) => a + '*'.repeat(Math.max(0, b.length)) + c)
    : ''

  return (
    <SplitLayout page="signup">
      <div className="-mt-1 mb-1 text-[clamp(10px,0.8vw,12px)] font-semibold uppercase tracking-[0.08em] text-slate-600 max-[900px]:text-[9px]">
        VERIFY YOUR EMAIL
      </div>
      <h1 className="mb-2 text-[clamp(20px,1.95vw,30px)] font-bold text-[#0f2b4a] max-[900px]:text-[22px] max-[640px]:text-[20px]">
        Check your inbox
      </h1>
      <p className="mb-4 text-[clamp(12px,0.9vw,14px)] text-slate-600 max-[900px]:text-[12px]">
        We sent a 6-digit verification code to{' '}
        <span className="font-semibold text-slate-800">{maskedEmail}</span>.
        Enter it below to verify your email address.
      </p>

      <form onSubmit={handleVerify} noValidate>
        <TextField
          label="Verification code"
          placeholder="Enter 6-digit code"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          value={code}
          onChange={(e) => {
            const val = e.target.value.replace(/\D/g, '').slice(0, 6)
            setCode(val)
            if (error) setError(null)
          }}
          error={error}
        />

        <button
          className="mt-2 h-[clamp(38px,2.6vw,44px)] w-full rounded border-0 bg-[#79b4cc] text-[clamp(12px,0.9vw,14px)] font-semibold text-white transition-colors hover:bg-[#69a6bf] disabled:cursor-not-allowed disabled:bg-[#90bfd4] max-[900px]:h-9.5 max-[900px]:text-[12px] max-[640px]:h-9 max-[640px]:text-[11px]"
          type="submit"
          disabled={submitting || code.length < 6}
        >
          {submitting ? 'Verifying\u2026' : 'Verify email'}
        </button>
      </form>

      <div className="mt-3 text-center text-[clamp(11px,0.85vw,13px)] text-slate-600 max-[900px]:text-[10.5px]">
        {resendSuccess && (
          <p className="mb-1 text-green-600 font-medium">Verification code resent successfully.</p>
        )}
        {resendSeconds > 0 ? (
          <span>Resend code in {resendSeconds}s</span>
        ) : (
          <button
            type="button"
            className="font-semibold text-[#1e7fa8] hover:underline bg-transparent border-0 cursor-pointer p-0"
            onClick={handleResend}
          >
            Resend verification code
          </button>
        )}
      </div>

      <div className="mt-3 text-center text-[clamp(11px,0.85vw,13px)] text-slate-600 max-[900px]:text-[10.5px]">
        <Link
          to="/register"
          className="font-semibold text-[#1e7fa8] hover:underline"
        >
          &larr; Back to registration
        </Link>
      </div>
    </SplitLayout>
  )
}
