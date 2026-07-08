import { useMemo, useState, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import SplitLayout from '../components/SplitLayout.jsx'
import TextField from '../components/TextField.jsx'
import PasswordField from '../components/PasswordField.jsx'
import PasswordRuleList from '../components/PasswordRuleList.jsx'
import { allRulesPass, evaluatePasswordRules } from '../hooks/usePasswordRules.js'
import { forgotPassword, verifyCode, resetPassword } from '../api/passwordRecovery.js'

const RESEND_COOLDOWN = 59 // seconds

/**
 * Multi-step forgot-password flow:
 *  step 1 – enter email
 *  step 2 – email-sent confirmation
 *  step 3 – enter verification code
 *  step 4 – set new password
 */
export default function ForgotPasswordPage() {
  const navigate = useNavigate()
  const [step, setStep] = useState(1)

  // shared
  const [email, setEmail] = useState('')
  const [verificationCode, setVerificationCode] = useState('')
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  // step 3 – resend timer
  const [resendSeconds, setResendSeconds] = useState(RESEND_COOLDOWN)
  const resendTimerRef = useRef(null)

  // step 4 – passwords
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordFieldErrors, setPasswordFieldErrors] = useState({})

  const rules = useMemo(() => evaluatePasswordRules(newPassword), [newPassword])

  // ---------- resend timer ----------
  function startResendTimer() {
    setResendSeconds(RESEND_COOLDOWN)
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

  useEffect(() => () => clearInterval(resendTimerRef.current), [])

  // ---------- step 1 – request code ----------
  async function handleRequestCode(e) {
    e.preventDefault()
    setError(null)
    if (!email.trim()) {
      setError('Email address is required.')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Enter a valid email address')
      return
    }
    setSubmitting(true)
    try {
      await forgotPassword(email.trim())
      startResendTimer()
      setStep(3)
    } catch (err) {
      // Generic message to prevent account enumeration
      startResendTimer()
      setStep(3)
    } finally {
      setSubmitting(false)
    }
  }

  // ---------- step 2 → step 3 transition ----------
  function handleProceedToCode() {
    startResendTimer()
    setStep(3)
  }

  // auto-advance to step 3 after a brief pause (user sees confirmation)
  useEffect(() => {
    if (step === 2) {
      const id = setTimeout(() => handleProceedToCode(), 3000)
      return () => clearTimeout(id)
    }
  }, [step]) // eslint-disable-line react-hooks/exhaustive-deps

  // ---------- step 3 – verify code ----------
  async function handleVerifyCode(e) {
    e.preventDefault()
    setError(null)
    if (!verificationCode.trim()) {
      setError('Verification code is required.')
      return
    }
    setSubmitting(true)
    try {
      await verifyCode(email.trim(), verificationCode.trim())
      setStep(4)
    } catch (err) {
      setError(err.error || err.message || 'Invalid verification code. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  // ---------- resend ----------
  async function handleResend() {
    if (resendSeconds > 0) return
    setError(null)
    try {
      await forgotPassword(email.trim())
    } catch {
      // Error handled by UI state - silent to prevent account enumeration
    }
    startResendTimer()
  }

  // ---------- step 4 – reset password ----------
  function validatePasswords() {
    const errs = {}
    if (!newPassword) errs.newPassword = 'Password is required'
    else if (!allRulesPass(rules)) errs.newPassword = 'Password does not meet all requirements'
    if (!confirmPassword) errs.confirmPassword = 'Please confirm your password'
    else if (confirmPassword !== newPassword) errs.confirmPassword = "Passwords don't match."
    return errs
  }

  async function handleResetPassword(e) {
    e.preventDefault()
    setError(null)
    setPasswordFieldErrors({})
    const errs = validatePasswords()
    if (Object.keys(errs).length) {
      setPasswordFieldErrors(errs)
      return
    }
    setSubmitting(true)
    try {
      await resetPassword(email.trim(), verificationCode.trim(), newPassword)
      navigate('/sign-in', {
        state: { passwordReset: true },
        replace: true,
      })
    } catch (err) {
      setError(err.error || err.message || 'Failed to reset password. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  // ======================= RENDER =======================

  // ---------- Step 1: Enter email ----------
  if (step === 1) {
    return (
      <SplitLayout page="signin">
        <h1 className="mb-4 text-[clamp(22px,2vw,30px)] font-bold text-[#0f2b4a] max-[900px]:text-[24px] max-[640px]:text-[21px]">
          Reset password
        </h1>

        <form onSubmit={handleRequestCode} noValidate>
          <TextField
            label="Email"
            type="email"
            placeholder="Enter your email"
            hint="e.g. username@domain.com"
            autoComplete="email"
            value={email}
            onChange={(e) => { setEmail(e.target.value); setError(null) }}
            error={error}
          />

          <button
            className="mt-3 h-[clamp(40px,2.7vw,46px)] w-full rounded border-0 bg-[#1e7fa8] text-[clamp(12px,0.95vw,15px)] font-semibold text-white transition-colors hover:bg-[#196a8e] disabled:cursor-not-allowed disabled:bg-[#90bfd4] max-[900px]:h-10 max-[900px]:text-[12px] max-[640px]:h-9 max-[640px]:text-[11px]"
            type="submit"
            disabled={submitting || !email.trim()}
          >
            {submitting ? 'Sending\u2026' : 'Request OTP'}
          </button>
        </form>

        <div className="mt-2.5 text-center text-[clamp(12px,0.9vw,14px)] text-slate-600 max-[900px]:text-[11px] max-[640px]:text-[10px]">
          Don&rsquo;t have an account?{" "}
          <Link className="font-semibold text-[#1e7fa8] hover:underline" to="/register">Create an account</Link>
        </div>
      </SplitLayout>
    )
  }

  // ---------- Step 2: Email sent confirmation ----------
  if (step === 2) {
    return (
      <SplitLayout page="signin">
        <h1 className="mb-4 text-[clamp(22px,2vw,30px)] font-bold text-[#0f2b4a] max-[900px]:text-[24px] max-[640px]:text-[21px]">
          Email sent
        </h1>
        <p className="text-[clamp(13px,0.95vw,15px)] leading-relaxed text-slate-700 max-[900px]:text-[13px]">
          We sent an email to {email} with a link to reset your password. Please follow the instructions in the email.
        </p>
      </SplitLayout>
    )
  }

  // ---------- Step 3: Enter verification code ----------
  if (step === 3) {
    return (
      <SplitLayout page="signin">
        <h1 className="mb-2 text-[clamp(22px,2vw,30px)] font-bold text-[#0f2b4a] max-[900px]:text-[24px] max-[640px]:text-[21px]">
          Enter verification code
        </h1>
        <p className="mb-4 text-[clamp(12px,0.9vw,14px)] leading-relaxed text-slate-600 max-[900px]:text-[12px]">
          The verification code has been sent to your email to {email}.
        </p>

        <form onSubmit={handleVerifyCode} noValidate>
          <div className="mb-2.5 flex flex-col gap-1.5">
            <label className="text-[clamp(13px,0.95vw,15px)] font-semibold text-slate-900 max-[900px]:text-[12px]" htmlFor="verification-code">
              Verification code
            </label>
            <input
              id="verification-code"
              type="text"
              placeholder="Enter verification code"
              autoComplete="one-time-code"
              value={verificationCode}
              onChange={(e) => { setVerificationCode(e.target.value); setError(null) }}
              className={[
                'h-[clamp(40px,2.7vw,48px)] w-full rounded border bg-white py-[clamp(6px,0.75vw,9px)] px-[clamp(11px,1.1vw,15px)] text-[clamp(13px,1vw,15px)] text-slate-900 outline-none transition-[border-color,box-shadow] placeholder:text-slate-500 focus:border-[#1e7fa8] focus:shadow-[0_0_0_3px_rgba(30,127,168,0.15)] max-[900px]:h-9 max-[900px]:py-[6px] max-[900px]:px-3 max-[900px]:text-[13px] max-[640px]:h-8 max-[640px]:py-[5px] max-[640px]:text-[12px]',
                error ? 'border-red-600 bg-[#fff5f5]' : 'border-slate-300',
              ].join(' ')}
            />
            {error && (
              <span className="mt-0.5 break-words text-[clamp(11px,0.8vw,12.5px)] leading-[1.3] text-red-600 max-[900px]:text-[10.5px]">{error}</span>
            )}
          </div>

          <div className="mb-4 text-[clamp(12px,0.9vw,14px)] max-[900px]:text-[11px]">
            {resendSeconds > 0 ? (
              <span className="text-[#1e7fa8]">Not received yet? Resend in {resendSeconds} seconds</span>
            ) : (
              <button
                type="button"
                className="border-0 bg-transparent p-0 font-medium text-[#1e7fa8] hover:underline"
                onClick={handleResend}
              >
                Not received yet? Resend
              </button>
            )}
          </div>

          <button
            className="h-[clamp(40px,2.7vw,46px)] w-full rounded border-0 bg-[#1e7fa8] text-[clamp(12px,0.95vw,15px)] font-semibold text-white transition-colors hover:bg-[#196a8e] disabled:cursor-not-allowed disabled:bg-[#90bfd4] max-[900px]:h-10 max-[900px]:text-[12px] max-[640px]:h-9 max-[640px]:text-[11px]"
            type="submit"
            disabled={submitting || !verificationCode.trim()}
          >
            {submitting ? 'Verifying\u2026' : 'Continue'}
          </button>
        </form>
      </SplitLayout>
    )
  }

  // ---------- Step 4: New password ----------
  return (
    <SplitLayout page="signin">
      <h1 className="mb-4 text-[clamp(22px,2vw,30px)] font-bold text-[#0f2b4a] max-[900px]:text-[24px] max-[640px]:text-[21px]">
        Reset password
      </h1>

      <form onSubmit={handleResetPassword} noValidate>
        <PasswordField
          label="New password"
          placeholder="Enter your new password"
          autoComplete="new-password"
          value={newPassword}
          onChange={(e) => { setNewPassword(e.target.value); setPasswordFieldErrors((p) => { const n = { ...p }; delete n.newPassword; return n }) }}
          error={passwordFieldErrors.newPassword}
        />
        <PasswordRuleList rules={rules} isTyping={newPassword.length > 0} />

        <div className="mt-2">
          <PasswordField
            label="Confirm password"
            placeholder="Confirm your password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => { setConfirmPassword(e.target.value); setPasswordFieldErrors((p) => { const n = { ...p }; delete n.confirmPassword; return n }) }}
            error={passwordFieldErrors.confirmPassword}
            success={!passwordFieldErrors.confirmPassword && confirmPassword.length > 0 && confirmPassword === newPassword}
          />
        </div>

        {/* Confirm-password-must-match hint shown below confirm field */}
        {confirmPassword.length === 0 && (
          <ul className="my-0 mb-0.5 grid list-none gap-px p-0">
            <li className="flex items-center gap-1 text-[11px] leading-[1.3] text-slate-600 max-[900px]:text-[10.5px]">
              <span className="inline-flex h-[15px] w-[15px] flex-[0_0_15px] items-center justify-center" aria-hidden="true">
                <svg width="6" height="6" viewBox="0 0 6 6"><circle cx="3" cy="3" r="3" fill="currentColor" /></svg>
              </span>{" "}
              Confirm password must match new password
            </li>
          </ul>
        )}

        {error && (
          <div className="mt-2 break-words text-[11px] leading-[1.25] text-red-600" role="alert">{error}</div>
        )}

        <button
          className="mt-3 h-[clamp(40px,2.7vw,46px)] w-full rounded border-0 bg-[#1e7fa8] text-[clamp(12px,0.95vw,15px)] font-semibold text-white transition-colors hover:bg-[#196a8e] disabled:cursor-not-allowed disabled:bg-[#90bfd4] max-[900px]:h-10 max-[900px]:text-[12px] max-[640px]:h-9 max-[640px]:text-[11px]"
          type="submit"
          disabled={submitting || !newPassword || !confirmPassword}
        >
          {submitting ? 'Resetting\u2026' : 'Reset'}
        </button>
      </form>
    </SplitLayout>
  )
}
