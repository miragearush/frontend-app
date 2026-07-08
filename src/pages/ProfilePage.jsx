import { useState, useEffect, useRef } from 'react'
import PropTypes from 'prop-types'
import { useAuth } from '../auth/AuthContext.jsx'
import Navbar from '../components/Navbar.jsx'
import Toast from '../components/Toast.jsx'
import TextField from '../components/TextField.jsx'
import PasswordField from '../components/PasswordField.jsx'
import PasswordRuleList from '../components/PasswordRuleList.jsx'
import { evaluatePasswordRules, allRulesPass } from '../hooks/usePasswordRules.js'
import { getUser, updateUserName, updateUserImage, updatePassword, changeEmail } from '../api/users.js'

const TABS = ['General information', 'Change password', 'Change email']

const NAME_REGEX = /^[A-Za-z\-']+$/
const NAME_MAX = 50
const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9]+([.-][a-zA-Z0-9]+)*\.[a-zA-Z]{2,}$/

function validateName(value, label) {
  if (!value.trim()) return `${label} is required.`
  if (value.length > NAME_MAX) return `${label} must be up to ${NAME_MAX} characters. Only Latin letters, hyphens, and apostrophes are allowed.`
  if (!NAME_REGEX.test(value)) return `${label} must be up to ${NAME_MAX} characters. Only Latin letters, hyphens, and apostrophes are allowed.`
  return ''
}

function ConfirmMatchRule({ label, match, isTyping }) {
  const unmatchedColor = isTyping ? 'text-red-600' : 'text-slate-600'
  const color = match ? 'text-green-600' : unmatchedColor
  return (
    <div className={`flex items-center gap-1 text-[11px] leading-[1.3] ${color}`}>
      <span className="inline-flex h-[15px] w-[15px] flex-[0_0_15px] items-center justify-center" aria-hidden="true">
        {match ? (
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
    </div>
  )
}

ConfirmMatchRule.propTypes = {
  label: PropTypes.string.isRequired,
  match: PropTypes.bool.isRequired,
  isTyping: PropTypes.bool.isRequired,
}

function Avatar({ size = 120, imageUrl, onClickEdit, onRemove, fileRef: fileRefProp, onFileChange }) {
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <div
        className="flex items-center justify-center rounded-full bg-gray-200 overflow-hidden"
        style={{ width: size, height: size }}
      >
        {imageUrl ? (
          <img src={imageUrl} alt="Avatar" className="h-full w-full object-cover" />
        ) : (
          <svg className="text-gray-400" style={{ width: size * 0.5, height: size * 0.5 }} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
          </svg>
        )}
      </div>
      <button
        onClick={onClickEdit}
        className="absolute bottom-0 right-0 flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-[var(--color-page-bg)] text-[var(--color-primary)] hover:bg-[var(--color-primary)] hover:text-white transition-colors"
        aria-label="Change avatar"
        type="button"
      >
        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.774 48.774 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 12.75a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0z" />
        </svg>
      </button>
      {imageUrl && (
        <button
          onClick={onRemove}
          className="absolute top-0 right-0 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-red-500 text-white hover:bg-red-600 transition-colors"
          aria-label="Remove avatar"
          type="button"
        >
          <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={3}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      )}
      <input ref={fileRefProp} type="file" accept="image/*" className="hidden" onChange={onFileChange} />
    </div>
  )
}

Avatar.propTypes = {
  size: PropTypes.number,
  imageUrl: PropTypes.string,
  onClickEdit: PropTypes.func.isRequired,
  onRemove: PropTypes.func.isRequired,
  fileRef: PropTypes.object.isRequired,
  onFileChange: PropTypes.func.isRequired,
}

export default function ProfilePage() {
  const { user, updateUser } = useAuth()
  const [activeTab, setActiveTab] = useState(0)
  const [toast, setToast] = useState(null)

  // --- General Info state ---
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [firstNameErr, setFirstNameErr] = useState('')
  const [lastNameErr, setLastNameErr] = useState('')
  const [saving, setSaving] = useState(false)
  const fileRef = useRef(null)

  // --- Change Password state ---
  const [curPassword, setCurPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [pwErrors, setPwErrors] = useState({})
  const [pwSaving, setPwSaving] = useState(false)

  // --- Change Email state ---
  const [newEmail, setNewEmail] = useState('')
  const [confirmEmail, setConfirmEmail] = useState('')
  const [emailPassword, setEmailPassword] = useState('')
  const [emailErrors, setEmailErrors] = useState({})
  const [emailSaving, setEmailSaving] = useState(false)
  const [emailConfirmationSent, setEmailConfirmationSent] = useState(false)
  const [confirmedEmail, setConfirmedEmail] = useState('')

  useEffect(() => {
    if (!user) return

    // Parse first/last name from userName as fallback
    const parts = (user.userName || '').split(' ')
    const fallbackFirst = parts[0] || ''
    const fallbackLast = parts.slice(1).join(' ') || ''

    setLoading(true)
    getUser()
      .then((data) => {
        setProfile(data)
        setFirstName(data.firstName || '')
        setLastName(data.lastName || '')
      })
      .catch(() => {
        setProfile({ firstName: fallbackFirst, lastName: fallbackLast, imageUrl: '' })
        setFirstName(fallbackFirst)
        setLastName(fallbackLast)
      })
      .finally(() => setLoading(false))
  }, [user])

  // --- General Info handlers ---
  const startEdit = () => {
    setFirstName(profile?.firstName || '')
    setLastName(profile?.lastName || '')
    setFirstNameErr('')
    setLastNameErr('')
    setEditing(true)
  }

  const cancelEdit = () => {
    setEditing(false)
    setFirstNameErr('')
    setLastNameErr('')
  }

  const saveGeneralInfo = async () => {
    const fnErr = validateName(firstName, 'First name')
    const lnErr = validateName(lastName, 'Last name')
    setFirstNameErr(fnErr)
    setLastNameErr(lnErr)
    if (fnErr || lnErr) return

    setSaving(true)
    try {
      await updateUserName({ firstName: firstName.trim(), lastName: lastName.trim() })
      setProfile((p) => ({ ...p, firstName: firstName.trim(), lastName: lastName.trim() }))
      updateUser({ userName: `${firstName.trim()} ${lastName.trim()}` })
      setEditing(false)
      setToast({ title: 'Success', message: 'Your account has been updated successfully.' })
    } catch (err) {
      setToast({ title: 'Error', message: err.error || 'Failed to update name.' })
    } finally {
      setSaving(false)
    }
  }

  const handleAvatarClick = () => fileRef.current?.click()

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = async () => {
      const base64 = reader.result.split(',')[1]
      try {
        await updateUserImage(base64)
        setProfile((p) => ({ ...p, imageUrl: reader.result }))
        setToast({ title: 'Success', message: 'Your account has been updated successfully.' })
      } catch {
        setToast({ title: 'Error', message: 'Failed to upload avatar.' })
      }
    }
    reader.readAsDataURL(file)
  }

  const handleAvatarRemove = async () => {
    try {
      await updateUserImage('')
      setProfile((p) => ({ ...p, imageUrl: null }))
      setToast({ title: 'Success', message: 'Profile photo removed.' })
    } catch {
      setToast({ title: 'Error', message: 'Failed to remove avatar.' })
    }
  }

  // --- Change Password handlers ---
  const pwRules = evaluatePasswordRules(newPassword)
  const confirmMatch = confirmPassword.length > 0 && newPassword === confirmPassword

  const savePassword = async () => {
    const errors = {}
    if (!curPassword) errors.curPassword = 'Current password is required.'
    if (!allRulesPass(pwRules)) errors.newPassword = 'Password does not meet requirements.'
    if (!confirmPassword) errors.confirmPassword = 'Please confirm your new password.'
    else if (newPassword !== confirmPassword) errors.confirmPassword = 'Passwords do not match.'
    setPwErrors(errors)
    if (Object.keys(errors).length) return

    setPwSaving(true)
    try {
      await updatePassword({ currentPassword: curPassword, newPassword })
      setCurPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setPwErrors({})
      setToast({ title: 'Success', message: 'Your password has been updated successfully.' })
    } catch (err) {
      setToast({ title: 'Error', message: err.error || 'Failed to update password.' })
    } finally {
      setPwSaving(false)
    }
  }

  // --- Change Email handlers ---
  const saveEmail = async () => {
    const errors = {}
    if (!newEmail) errors.newEmail = 'New email is required.'
    else if (!EMAIL_REGEX.test(newEmail)) errors.newEmail = 'Invalid email address. Please ensure it follows the format: username@domain.com'
    if (!confirmEmail) errors.confirmEmail = 'Please confirm your new email.'
    else if (newEmail !== confirmEmail) errors.confirmEmail = 'Emails do not match.'
    if (!emailPassword) errors.emailPassword = 'Current password is required.'
    setEmailErrors(errors)
    if (Object.keys(errors).length) return

    setEmailSaving(true)
    try {
      await changeEmail({ newEmail, password: emailPassword })
      setConfirmedEmail(newEmail)
      setNewEmail('')
      setConfirmEmail('')
      setEmailPassword('')
      setEmailErrors({})
      setEmailConfirmationSent(true)
    } catch (err) {
      setToast({ title: 'Error', message: err.error || 'Failed to change email.' })
    } finally {
      setEmailSaving(false)
    }
  }

  // --- Avatar usage helper props ---
  const avatarProps = {
    imageUrl: profile?.imageUrl,
    onClickEdit: handleAvatarClick,
    onRemove: handleAvatarRemove,
    fileRef: fileRef,
    onFileChange: handleAvatarChange,
  }
  // --- Tab content renderers ---
  const renderGeneralInfo = () => {
    if (loading) return <div className="p-8 text-center text-[var(--color-muted)]">Loading...</div>

    if (!editing) {
      return (
        <div className="rounded-xl bg-white p-8 shadow-sm" style={{ maxWidth: 560 }}>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-[var(--color-text)]">General information</h2>
            <button onClick={startEdit} className="text-[var(--color-muted)] hover:text-[var(--color-primary)] transition-colors" aria-label="Edit">
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.832 19.82a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487zm0 0L19.5 7.125" />
              </svg>
            </button>
          </div>
          <div className="flex items-center gap-8">
            <Avatar {...avatarProps} />
            <div className="space-y-3">
              <div className="flex gap-4">
                <span className="text-[15px] font-bold text-[var(--color-text)] w-24">First name</span>
                <span className="text-[15px] text-[var(--color-text)]">{profile?.firstName}</span>
              </div>
              <div className="flex gap-4">
                <span className="text-[15px] font-bold text-[var(--color-text)] w-24">Last name</span>
                <span className="text-[15px] text-[var(--color-text)]">{profile?.lastName}</span>
              </div>
            </div>
          </div>
        </div>
      )
    }

    return (
      <div className="rounded-xl bg-white p-8 shadow-sm" style={{ maxWidth: 560 }}>
        <h2 className="text-xl font-bold text-[var(--color-text)] mb-6">General information</h2>
        <div className="flex items-start gap-8">
          <Avatar {...avatarProps} />
          <div className="flex-1 space-y-1">
            <TextField
              label="First name"
              value={firstName}
              onChange={(e) => {
                setFirstName(e.target.value)
                setFirstNameErr(validateName(e.target.value, 'First name'))
              }}
              error={firstNameErr}
              placeholder="Enter your first name"
              hint="e.g. Johnson"
            />
            <TextField
              label="Last name"
              value={lastName}
              onChange={(e) => {
                setLastName(e.target.value)
                setLastNameErr(validateName(e.target.value, 'Last name'))
              }}
              error={lastNameErr}
              placeholder="Enter your last name"
              hint="e.g. Doe"
            />
          </div>
        </div>
        <div className="mt-6 flex justify-center gap-3">
          <button
            onClick={cancelEdit}
            className="rounded-lg border border-[var(--color-primary)] px-6 py-2 text-sm font-semibold text-[var(--color-primary)] hover:bg-blue-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={saveGeneralInfo}
            disabled={saving}
            className="rounded-lg bg-[var(--color-primary)] px-6 py-2 text-sm font-semibold text-white hover:bg-[var(--color-primary-hover)] disabled:bg-[var(--color-primary-disabled)] transition-colors"
          >
            {saving ? 'Saving...' : 'Save changes'}
          </button>
        </div>
      </div>
    )
  }

  const renderChangePassword = () => (
    <div className="rounded-xl bg-white p-8 shadow-sm" style={{ maxWidth: 560 }}>
      <h2 className="text-xl font-bold text-[var(--color-text)] mb-6">Change password</h2>
      <div className="space-y-1">
        <PasswordField
          label="Old password"
          value={curPassword}
          onChange={(e) => setCurPassword(e.target.value)}
          error={pwErrors.curPassword}
          placeholder="Enter your password"
        />
        <div>
          <PasswordField
            label="New password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Enter your new password"
          />
          <PasswordRuleList rules={pwRules} isTyping={newPassword.length > 0} />
          <ConfirmMatchRule label="Confirm password must match new password" match={confirmMatch} isTyping={confirmPassword.length > 0} />
        </div>
        <div>
          <PasswordField
            label="Confirm password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Confirm your new password"
          />
          <ConfirmMatchRule label="Confirm password must match new password" match={confirmMatch} isTyping={confirmPassword.length > 0} />
        </div>
      </div>
      <div className="mt-6 flex justify-end">
        <button
          onClick={savePassword}
          disabled={pwSaving}
          className="rounded-lg bg-[var(--color-primary)] px-6 py-2 text-sm font-semibold text-white hover:bg-[var(--color-primary-hover)] disabled:bg-[var(--color-primary-disabled)] transition-colors"
        >
          {pwSaving ? 'Saving...' : 'Save changes'}
        </button>
      </div>
    </div>
  )

  const renderChangeEmail = () => {
    if (emailConfirmationSent) {
      return (
        <div className="rounded-xl bg-white p-8 shadow-sm" style={{ maxWidth: 560 }}>
          <h2 className="text-xl font-bold text-[var(--color-text)] mb-4">Change email</h2>
          <p className="text-[15px] text-[var(--color-text)]">
            We sent an email to <strong>{confirmedEmail}</strong> with a confirmation link.
          </p>
          <p className="text-[15px] text-[var(--color-text)] mt-1">
            Please follow the instructions in the email.
          </p>
        </div>
      )
    }

    return (
      <div className="rounded-xl bg-white p-8 shadow-sm" style={{ maxWidth: 560 }}>
        <h2 className="text-xl font-bold text-[var(--color-text)] mb-6">Change email</h2>
        <div className="mb-4">
          <span className="text-[15px] font-bold text-[var(--color-text)]">Current email: </span>
          <span className="text-[15px] text-[var(--color-text)]">{user?.email}</span>
        </div>
        <div className="space-y-1">
          <TextField
            label="New email"
            type="email"
            value={newEmail}
            onChange={(e) => {
              const v = e.target.value
              setNewEmail(v)
              if (v && !EMAIL_REGEX.test(v)) {
                setEmailErrors((prev) => ({ ...prev, newEmail: 'Invalid email address. Please ensure it follows the format: username@domain.com' }))
              } else {
                setEmailErrors((prev) => ({ ...prev, newEmail: '' }))
              }
            }}
            error={emailErrors.newEmail}
            placeholder="Enter your new email"
            hint="e.g. username@domain.com"
          />
          <TextField
            label="Confirm new email"
            type="email"
            value={confirmEmail}
            onChange={(e) => {
              const v = e.target.value
              setConfirmEmail(v)
              if (v && !EMAIL_REGEX.test(v)) {
                setEmailErrors((prev) => ({ ...prev, confirmEmail: 'Invalid email address. Please ensure it follows the format: username@domain.com' }))
              } else {
                setEmailErrors((prev) => ({ ...prev, confirmEmail: '' }))
              }
            }}
            error={emailErrors.confirmEmail}
            placeholder="Confirm your new email"
            hint="e.g. username@domain.com"
          />
          <PasswordField
            label="Current password"
            value={emailPassword}
            onChange={(e) => {
              setEmailPassword(e.target.value)
              if (emailErrors.emailPassword) setEmailErrors((prev) => ({ ...prev, emailPassword: '' }))
            }}
            error={emailErrors.emailPassword}
            placeholder="Enter your password"
          />
        </div>
        <div className="mt-6 flex justify-end">
          <button
            onClick={saveEmail}
            disabled={emailSaving}
            className="rounded-lg bg-[var(--color-primary)] px-6 py-2 text-sm font-semibold text-white hover:bg-[var(--color-primary-hover)] disabled:bg-[var(--color-primary-disabled)] transition-colors"
          >
            {emailSaving ? 'Confirming...' : 'Confirm'}
          </button>
        </div>
      </div>
    )
  }

  const tabContent = [renderGeneralInfo, renderChangePassword, renderChangeEmail]

  return (
    <div className="min-h-screen bg-[var(--color-page-bg)]">
      <Navbar user={user} />

      {toast && (
        <Toast title={toast.title} message={toast.message} onClose={() => setToast(null)} />
      )}

      <div className="mx-auto max-w-3xl px-6 py-10">
        <h1 className="text-2xl font-bold text-[var(--color-text)] mb-8">My profile</h1>

        <div className="flex gap-12">
          {/* Sidebar tabs */}
          <nav className="flex flex-col gap-1 min-w-[180px]">
            {TABS.map((tab, i) => (
              <button
                key={tab}
                onClick={() => setActiveTab(i)}
                className={`text-left text-[15px] font-semibold py-2 border-b-[3px] transition-colors ${
                  activeTab === i
                    ? 'text-[var(--color-text)] border-[#145f80]'
                    : 'text-[var(--color-muted)] border-transparent hover:text-[var(--color-text)]'
                }`}
              >
                {tab}
              </button>
            ))}
          </nav>

          {/* Tab content */}
          <div className="flex-1">
            {tabContent[activeTab]()}
          </div>
        </div>
      </div>
    </div>
  )
}
