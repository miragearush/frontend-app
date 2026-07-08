import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import ReCAPTCHA from 'react-google-recaptcha'
import SplitLayout from '../components/SplitLayout.jsx'
import TextField from '../components/TextField.jsx'
import { initiateRegistration } from '../api/auth.js'

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9]+([.-][a-zA-Z0-9]+)*\.[a-zA-Z]{2,}$/
const NAME_REGEX = /^[A-Za-z\u00C0-\u024F][A-Za-z\u00C0-\u024F'\- ]{0,49}$/

const RECAPTCHA_SITE_KEY = import.meta.env.VITE_RECAPTCHA_SITE_KEY

const empty = { firstName: '', lastName: '', email: '' }

export default function RegisterPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState(empty)
  const [fieldErrors, setFieldErrors] = useState({})
  const [formError, setFormError] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [recaptchaToken, setRecaptchaToken] = useState(null)
  const recaptchaRef = useRef(null)

  function validateField(field, value) {
    switch (field) {
      case 'firstName':
        if (!value.trim()) return 'First name is required'
        if (!NAME_REGEX.test(value.trim()))
          return 'First name must be up to 50 characters. Only Latin letters, hyphens, and apostrophes are allowed.'
        return null
      case 'lastName':
        if (!value.trim()) return 'Last name is required'
        if (!NAME_REGEX.test(value.trim()))
          return 'Last name must be up to 50 characters. Only Latin letters, hyphens, and apostrophes are allowed.'
        return null
      case 'email':
        if (!value.trim()) return 'Email is required'
        if (!EMAIL_REGEX.test(value))
          return 'Invalid email address. Please ensure it follows the format: username@domain.com'
        return null
      default:
        return null
    }
  }

  const update = (field) => (e) => {
    const value = e.target.value
    setForm((f) => ({ ...f, [field]: value }))
    const err = validateField(field, value)
    setFieldErrors((prev) => {
      const updated = { ...prev }
      if (err) updated[field] = err
      else delete updated[field]
      return updated
    })
  }

  function validateAll() {
    const errs = {}
    ;['firstName', 'lastName', 'email'].forEach((field) => {
      const err = validateField(field, form[field])
      if (err) errs[field] = err
    })
    if (!recaptchaToken) errs.recaptcha = 'Please complete the reCAPTCHA verification'
    return errs
  }

  async function onSubmit(e) {
    e.preventDefault()
    setFormError(null)
    const errs = validateAll()
    if (Object.keys(errs).length) {
      setFieldErrors(errs)
      return
    }
    setSubmitting(true)
    try {
      await initiateRegistration({
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim(),
        recaptchaToken,
      })
      navigate('/verify-email', {
        state: { email: form.email.trim() },
      })
    } catch (err) {
      console.error('[register] failed', err)
      if (err.fieldErrors && Object.keys(err.fieldErrors).length) {
        setFieldErrors(err.fieldErrors)
      } else {
        const message = err.message || err.error || 'Something went wrong. Please try again.'
        if (/email/i.test(message)) {
          setFieldErrors((prev) => ({ ...prev, email: message }))
        } else if (/recaptcha|captcha/i.test(message)) {
          setFieldErrors((prev) => ({ ...prev, recaptcha: message }))
        } else {
          setFormError(message)
        }
      }
      // Reset reCAPTCHA on failure
      recaptchaRef.current?.reset()
      setRecaptchaToken(null)
    } finally {
      setSubmitting(false)
    }
  }

  const canSubmit = form.firstName.trim() && form.lastName.trim() && form.email.trim() && recaptchaToken

  return (
    <SplitLayout page="signup">
      <div className="-mt-1 mb-1 text-[clamp(10px,0.8vw,12px)] font-semibold uppercase tracking-[0.08em] text-slate-600 max-[900px]:text-[9px]">LET&rsquo;S GET YOU STARTED</div>
      <h1 className="mb-3 text-[clamp(20px,1.95vw,30px)] font-bold text-[#0f2b4a] max-[900px]:text-[22px] max-[640px]:text-[20px]">Create an account</h1>

      <form onSubmit={onSubmit} noValidate>
        <div className="grid grid-cols-2 gap-x-3.5 max-[1100px]:grid-cols-1 max-[1024px]:gap-x-2.5">
          <TextField
            label="First name"
            placeholder="Enter your first name"
            hint="e.g. Johnson"
            autoComplete="given-name"
            value={form.firstName}
            onChange={update('firstName')}
            error={fieldErrors.firstName}
          />
          <TextField
            label="Last name"
            placeholder="Enter your last name"
            hint="e.g. Doe"
            autoComplete="family-name"
            value={form.lastName}
            onChange={update('lastName')}
            error={fieldErrors.lastName}
          />
          <div className="col-span-2 max-[1100px]:col-span-1">
            <TextField
              label="Email"
              type="email"
              placeholder="Enter your email"
              hint="e.g. username@domain.com"
              autoComplete="email"
              value={form.email}
              onChange={update('email')}
              error={fieldErrors.email}
            />
          </div>
          {/* reCAPTCHA */}
          <div className="col-span-2 max-[1100px]:col-span-1 mb-1.5 mt-2">
            <ReCAPTCHA
              ref={recaptchaRef}
              sitekey={RECAPTCHA_SITE_KEY}
              onChange={(token) => {
                setRecaptchaToken(token)
                setFieldErrors((prev) => { const u = { ...prev }; delete u.recaptcha; return u })
              }}
              onExpired={() => setRecaptchaToken(null)}
            />
            {fieldErrors.recaptcha && (
              <div className="mt-1 text-[11px] text-red-600">{fieldErrors.recaptcha}</div>
            )}
          </div>
        </div>

        <button
          className="mt-3 h-[clamp(38px,2.6vw,44px)] w-full rounded border-0 bg-[#79b4cc] text-[clamp(12px,0.9vw,14px)] font-semibold text-white transition-colors hover:bg-[#69a6bf] disabled:cursor-not-allowed disabled:bg-[#90bfd4] max-[900px]:h-9.5 max-[900px]:text-[12px] max-[640px]:h-9 max-[640px]:text-[11px]"
          type="submit"
          disabled={submitting || !canSubmit}
        >
          {submitting ? 'Sending verification code\u2026' : 'Continue'}
        </button>
        {formError && (
          <div className="mt-2 break-words text-[11px] leading-[1.25] text-red-600" role="alert">
            {formError}
          </div>
        )}
      </form>

      <div className="mt-4 text-center text-[clamp(11px,0.85vw,13px)] text-slate-600 max-[900px]:text-[10.5px] max-[640px]:text-[10px]">
        Already have an account?{' '}
        <Link className="font-semibold text-[#1e7fa8] hover:underline" to="/sign-in">
          Login
        </Link>{' '}
        instead
      </div>

      {/* Social Login Divider */}
      <div className="mt-4 flex items-center gap-3">
        <div className="h-px flex-1 bg-slate-300" />
        <span className="text-[clamp(11px,0.8vw,13px)] font-medium text-slate-500">OR</span>
        <div className="h-px flex-1 bg-slate-300" />
      </div>

      {/* Google Sign-up Button */}
      <button
        type="button"
        onClick={() => { window.location.href = import.meta.env.VITE_GOOGLE_AUTH_URL || `${import.meta.env.VITE_API_BASE_URL || ''}/api/auth/google` }}
        className="mt-3 flex h-[clamp(38px,2.6vw,44px)] w-full items-center justify-center gap-2.5 rounded border border-slate-300 bg-white text-[clamp(12px,0.9vw,14px)] font-medium text-slate-700 transition-colors hover:bg-slate-50 max-[900px]:h-9.5 max-[640px]:h-9"
      >
        <svg width="18" height="18" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#34A853" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#FBBC05" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>
        Continue with Google
      </button>
    </SplitLayout>
  )
}
