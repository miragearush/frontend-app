import { useMemo, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import SplitLayout from '../components/SplitLayout.jsx'
import PasswordField from '../components/PasswordField.jsx'
import PasswordRuleList from '../components/PasswordRuleList.jsx'
import { allRulesPass, evaluatePasswordRules } from '../hooks/usePasswordRules.js'
import { completeRegistration } from '../api/auth.js'

export default function SetPasswordPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const email = location.state?.email ?? ''

  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [formError, setFormError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const rules = useMemo(() => evaluatePasswordRules(password), [password])

  // Redirect to register if no email in state
  if (!email) {
    navigate('/register', { replace: true })
    return null
  }

  function validateFields() {
    const errs = {}
    if (!password) {
      errs.password = 'Password is required'
    } else if (!allRulesPass(rules)) {
      errs.password = 'Password does not meet all requirements'
    }
    if (!confirmPassword) {
      errs.confirmPassword = 'Please confirm your password'
    } else if (confirmPassword !== password) {
      errs.confirmPassword = "Passwords don\u2019t match."
    }
    return errs
  }

  function handlePasswordChange(e) {
    const val = e.target.value
    setPassword(val)
    if (fieldErrors.password) {
      setFieldErrors((prev) => { const n = { ...prev }; delete n.password; return n })
    }
  }

  function handleConfirmChange(e) {
    const val = e.target.value
    setConfirmPassword(val)
    setFieldErrors((prev) => {
      const n = { ...prev }
      if (!val) {
        n.confirmPassword = 'Please confirm your password'
      } else if (val !== password) {
        n.confirmPassword = "Passwords don\u2019t match."
      } else {
        delete n.confirmPassword
      }
      return n
    })
  }

  async function onSubmit(e) {
    e.preventDefault()
    setFormError(null)
    const errs = validateFields()
    if (Object.keys(errs).length) {
      setFieldErrors(errs)
      return
    }
    setSubmitting(true)
    try {
      await completeRegistration({ email, password, confirmPassword })
      navigate('/sign-in', {
        state: { justRegistered: true, email },
        replace: true,
      })
    } catch (err) {
      console.error('[setup-password] failed', err)
      const message = err.message || err.error || 'Something went wrong. Please try again.'
      if (/password/i.test(message)) {
        setFieldErrors((prev) => ({ ...prev, password: message }))
      } else if (/not verified|verification/i.test(message)) {
        navigate('/verify-email', { state: { email }, replace: true })
      } else {
        setFormError(message)
      }
    } finally {
      setSubmitting(false)
    }
  }

  const canSubmit = password.length > 0 && confirmPassword.length > 0

  return (
    <SplitLayout page="signup">
      <div className="-mt-1 mb-1 text-[clamp(10px,0.8vw,12px)] font-semibold uppercase tracking-[0.08em] text-slate-600 max-[900px]:text-[9px]">
        ALMOST THERE
      </div>
      <h1 className="mb-2 text-[clamp(20px,1.95vw,30px)] font-bold text-[#0f2b4a] max-[900px]:text-[22px] max-[640px]:text-[20px]">
        Set your password
      </h1>
      <p className="mb-4 text-[clamp(12px,0.9vw,14px)] text-slate-600 max-[900px]:text-[12px]">
        Create a strong password for{' '}
        <span className="font-semibold text-slate-800">{email}</span>.
      </p>

      <form onSubmit={onSubmit} noValidate>
        <PasswordField
          label="Password"
          placeholder="Enter your password"
          autoComplete="new-password"
          value={password}
          onChange={handlePasswordChange}
          error={fieldErrors.password}
        />
        <PasswordRuleList rules={rules} isTyping={password.length > 0} />

        <PasswordField
          label="Confirm password"
          placeholder="Confirm your password"
          hint="Confirm password must match your password"
          autoComplete="new-password"
          value={confirmPassword}
          onChange={handleConfirmChange}
          error={fieldErrors.confirmPassword}
          success={
            !fieldErrors.confirmPassword &&
            confirmPassword.length > 0 &&
            confirmPassword === password
          }
        />

        <button
          className="mt-2 h-[clamp(38px,2.6vw,44px)] w-full rounded border-0 bg-[#79b4cc] text-[clamp(12px,0.9vw,14px)] font-semibold text-white transition-colors hover:bg-[#69a6bf] disabled:cursor-not-allowed disabled:bg-[#90bfd4] max-[900px]:h-9.5 max-[900px]:text-[12px] max-[640px]:h-9 max-[640px]:text-[11px]"
          type="submit"
          disabled={submitting || !canSubmit}
        >
          {submitting ? 'Creating account\u2026' : 'Create an account'}
        </button>
        {formError && (
          <div className="mt-2 break-words text-[11px] leading-[1.25] text-red-600" role="alert">
            {formError}
          </div>
        )}
      </form>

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
