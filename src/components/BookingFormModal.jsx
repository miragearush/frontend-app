import { useEffect, useMemo, useRef, useState } from 'react'
import PropTypes from 'prop-types'
import { createBooking, updateBooking } from '../api/bookings.js'

const NAME_REGEX = /^[A-Za-z\u00C0-\u024F][A-Za-z\u00C0-\u024F'\- ]{0,49}$/

const validateName = (label, value) => {
  const trimmed = value.trim()
  if (!trimmed) return `${label} is required`
  if (!NAME_REGEX.test(trimmed)) {
    return `${label} must be up to 50 characters. Only Latin letters, hyphens, and apostrophes are allowed.`
  }
  return null
}

const fmtDate = (iso) => {
  if (!iso) return ''
  try {
    return new Date(iso + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  } catch { return iso }
}

const parsePriceInt = (str) => {
  if (!str) return 0
  const n = parseInt(String(str).replace(/\D/g, ''), 10)
  return isNaN(n) ? 0 : n
}

const parseMealPlanSelection = (value, availableMealPlans = []) => {
  if (!value) return []
  const parts = String(value)
    .split(/\s*\+\s*/)
    .map((part) => part.trim())
    .filter(Boolean)

  if (parts.length === 0) return []
  if (availableMealPlans.length === 0) return parts.slice(0, 2)

  const normalizedAvailable = new Map(
    availableMealPlans.map((plan) => [plan.toLowerCase(), plan])
  )

  return parts
    .map((part) => normalizedAvailable.get(part.toLowerCase()) || part)
    .filter((plan, index, all) => availableMealPlans.includes(plan) && all.indexOf(plan) === index)
}

const extractMealKeys = (selectedMealPlans) =>
  selectedMealPlans
    .map((mealPlan) => mealPlan.match(/\(([^)]+)\)/)?.[1] || mealPlan)
    .map((mealKey) => mealKey.trim())
    .filter(Boolean)

const calcTotal = (tour, duration, adults, children, selectedMealPlans) => {
  let base = 0
  // tour.price is a map like {"7 days": "$1400"} from the detail endpoint
  if (tour.price && typeof tour.price === 'object' && !Array.isArray(tour.price)) {
    const priceStr = tour.price[duration]
    if (priceStr) {
      base = parsePriceInt(priceStr)
    } else {
      // Try first available price entry
      const firstVal = Object.values(tour.price)[0]
      if (firstVal) base = parsePriceInt(firstVal)
    }
  } else if (tour.price && typeof tour.price === 'string') {
    // "From $1400 for 1 person" — parse the number
    base = parsePriceInt(tour.price)
  }
  if (base === 0 && tour.pricePerPerson) {
    base = Math.round(Number(tour.pricePerPerson))
  }
  const payingGuests = Math.max(1, (adults || 0) + (children || 0))
  let total = base * payingGuests
  if (tour.mealSupplementsPerDay && selectedMealPlans.length > 0) {
    const days = parseInt(duration) || 0
    extractMealKeys(selectedMealPlans).forEach((mealKey) => {
      const suppStr = tour.mealSupplementsPerDay[mealKey]
      if (suppStr) {
        const supp = parsePriceInt(suppStr)
        total += supp * days * payingGuests
      }
    })
  }
  return total > 0 ? `$${total}` : '$0'
}

// Icon components
const CalendarIcon = () => (
  <svg className="h-4 w-4 text-[var(--color-primary)]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
  </svg>
)
const PersonIcon = () => (
  <svg className="h-4 w-4 text-[var(--color-primary)]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 00-3-3.87" /><path d="M16 3.13a4 4 0 010 7.75" />
  </svg>
)
const MealIcon = () => (
  <svg className="h-4 w-4 text-[var(--color-primary)]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 8h1a4 4 0 010 8h-1" /><path d="M2 8h16v9a4 4 0 01-4 4H6a4 4 0 01-4-4V8z" /><line x1="6" y1="1" x2="6" y2="4" /><line x1="10" y1="1" x2="10" y2="4" /><line x1="14" y1="1" x2="14" y2="4" />
  </svg>
)

function IconSelect({ icon, value, onChange, children }) {
  return (
    <div className="relative flex items-center rounded-md border border-[var(--color-border)] bg-white focus-within:border-[var(--color-primary)] hover:border-[var(--color-primary)] transition-colors">
      <span className="pointer-events-none absolute left-3 flex items-center">{icon}</span>
      <select
        value={value}
        onChange={onChange}
        className="w-full appearance-none bg-transparent py-3 pl-10 pr-9 text-sm text-[var(--color-text)] outline-none cursor-pointer"
      >
        {children}
      </select>
      <span className="pointer-events-none absolute right-3 flex items-center">
        <svg className="h-4 w-4 text-[var(--color-muted)]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><polyline points="6 9 12 15 18 9" /></svg>
      </span>
    </div>
  )
}

IconSelect.propTypes = {
  icon: PropTypes.node,
  value: PropTypes.string,
  onChange: PropTypes.func.isRequired,
  children: PropTypes.node,
}

function GuestSelector({
  adults,
  childrenCount,
  maxAdults,
  maxChildren,
  maxGuests,
  filledAdults,
  leftAdults,
  totalAdults,
  onAdultsChange,
  onChildrenChange,
}) {
  const childSuffix = childrenCount !== 1 ? 'ren' : ''
  const childLabel = childrenCount > 0 ? `, ${childrenCount} child${childSuffix}` : ''
  const [open, setOpen] = useState(false)
  const guestRef = useRef(null)
  const totalGuests = adults + childrenCount

  useEffect(() => {
    if (!open) return undefined

    const handlePointerDown = (event) => {
      if (guestRef.current && !guestRef.current.contains(event.target)) {
        setOpen(false)
      }
    }

    document.addEventListener('mousedown', handlePointerDown)
    return () => document.removeEventListener('mousedown', handlePointerDown)
  }, [open])

  const canIncreaseAdults = adults < maxAdults && totalGuests < maxGuests
  const canIncreaseChildren = childrenCount < maxChildren && totalGuests < maxGuests

  return (
    <div ref={guestRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className={`flex w-full items-center gap-3 rounded-md border bg-white px-4 py-3 text-left transition-colors hover:border-[var(--color-primary)] ${open ? 'border-[var(--color-primary)] rounded-b-none' : 'border-[var(--color-border)]'}`}
      >
        <span className="flex shrink-0 items-center text-[var(--color-primary)]"><PersonIcon /></span>
        <span className="flex-1 text-[15px] text-[var(--color-text)]">
          {adults} adult{adults !== 1 ? 's' : ''}{childLabel}
        </span>
        <svg className={`h-4 w-4 text-[var(--color-muted)] transition-transform ${open ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
        </svg>
      </button>

      {open && (
        <div className="w-full rounded-b-[28px] border border-t-0 border-[var(--color-primary)] bg-white px-6 py-5 shadow-[0_8px_24px_rgba(15,43,74,0.12)]">
          <div className="pb-4">
            <div className="flex items-center justify-between">
              <span className="text-[16px] font-normal text-[var(--color-text)]">Adults</span>
              <div className="flex items-center gap-7">
                <button
                  type="button"
                  onClick={() => onAdultsChange(Math.max(1, adults - 1))}
                  disabled={adults <= 1}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--color-border)] text-[22px] leading-none text-[var(--color-text)] transition-colors hover:border-[var(--color-primary)] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  -
                </button>
                <span className="w-5 text-center text-[16px] font-normal text-[var(--color-text)]">{adults}</span>
                <button
                  type="button"
                  onClick={() => canIncreaseAdults && onAdultsChange(adults + 1)}
                  disabled={!canIncreaseAdults}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--color-border)] text-[22px] leading-none text-[var(--color-text)] transition-colors hover:border-[var(--color-primary)] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  +
                </button>
              </div>
            </div>
            <div className="mt-2 flex gap-4 text-[12px] text-[var(--color-muted)]">
              <span>Filled: {filledAdults}</span>
              <span>Left: {leftAdults}</span>
              <span>Total: {totalAdults}</span>
            </div>
            <p className="mt-1 text-[11px] text-[var(--color-muted)]">Children are not counted in hotel capacity.</p>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-[16px] font-normal text-[var(--color-text)]">Children</span>
            <div className="flex items-center gap-7">
              <button
                type="button"
                onClick={() => onChildrenChange(Math.max(0, childrenCount - 1))}
                disabled={childrenCount <= 0}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--color-border)] text-[22px] leading-none text-[var(--color-text)] transition-colors hover:border-[var(--color-primary)] disabled:cursor-not-allowed disabled:opacity-40"
              >
                -
              </button>
              <span className="w-5 text-center text-[16px] font-normal text-[var(--color-text)]">{childrenCount}</span>
              <button
                type="button"
                onClick={() => canIncreaseChildren && onChildrenChange(childrenCount + 1)}
                disabled={!canIncreaseChildren}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--color-border)] text-[22px] leading-none text-[var(--color-text)] transition-colors hover:border-[var(--color-primary)] disabled:cursor-not-allowed disabled:opacity-40"
              >
                +
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

GuestSelector.propTypes = {
  adults: PropTypes.number.isRequired,
  childrenCount: PropTypes.number,
  maxAdults: PropTypes.number,
  maxChildren: PropTypes.number,
  maxGuests: PropTypes.number,
  filledAdults: PropTypes.number,
  leftAdults: PropTypes.number,
  totalAdults: PropTypes.number,
  onAdultsChange: PropTypes.func.isRequired,
  onChildrenChange: PropTypes.func.isRequired,
}

function MealSelector({ mealPlans, selectedMealPlans, onToggleMeal, error }) {
  const [open, setOpen] = useState(false)
  const mealRef = useRef(null)
  const helperText = error || 'Select any meal options you want.'

  useEffect(() => {
    if (!open) return undefined

    const handlePointerDown = (event) => {
      if (mealRef.current && !mealRef.current.contains(event.target)) {
        setOpen(false)
      }
    }

    document.addEventListener('mousedown', handlePointerDown)
    return () => document.removeEventListener('mousedown', handlePointerDown)
  }, [open])

  let borderClass
  if (open && error) borderClass = 'border-red-500 rounded-b-none'
  else if (open) borderClass = 'border-[var(--color-primary)] rounded-b-none'
  else if (error) borderClass = 'border-red-500'
  else borderClass = 'border-[var(--color-border)]'

  return (
    <div ref={mealRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className={`flex w-full items-center gap-3 rounded-md border bg-white px-4 py-3 text-left transition-colors hover:border-[var(--color-primary)] ${borderClass}`}
      >
        <span className="flex shrink-0 items-center text-[var(--color-primary)]"><MealIcon /></span>
        <span className="flex-1 text-[15px] text-[var(--color-text)]">
          {selectedMealPlans.length > 0 ? selectedMealPlans.join(' + ') : 'Select meal options'}
        </span>
        <svg className={`h-4 w-4 text-[var(--color-muted)] transition-transform ${open ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
        </svg>
      </button>

      {open && (
        <div className={`w-full rounded-b-[16px] border border-t-0 bg-white px-6 py-5 shadow-[0_8px_24px_rgba(15,43,74,0.12)] ${error ? 'border-red-500' : 'border-[var(--color-primary)]'}`}>
          <div className="space-y-2">
            {mealPlans.map((meal) => {
              const checked = selectedMealPlans.includes(meal)
              return (
                <label key={meal} className="flex cursor-pointer items-center gap-3 rounded-md px-1 py-1.5 text-sm">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggleMeal(meal)}
                    className="h-4 w-4 accent-[var(--color-primary)]"
                  />
                  <span className="text-[var(--color-text)]">{meal}</span>
                </label>
              )
            })}
          </div>
          <div className="mt-3 border-t border-[var(--color-border)] pt-3">
            <p className={`text-[11px] ${error ? 'text-red-600' : 'text-[var(--color-muted)]'}`}>{helperText}</p>
          </div>
        </div>
      )}
    </div>
  )
}

MealSelector.propTypes = {
  mealPlans: PropTypes.arrayOf(PropTypes.string).isRequired,
  selectedMealPlans: PropTypes.arrayOf(PropTypes.string).isRequired,
  onToggleMeal: PropTypes.func.isRequired,
  error: PropTypes.string,
}

export default function BookingFormModal({ tour, editBooking, onClose, onSuccess, initialAdults, initialChildren, initialCombo, initialMealPlan }) {
  const isEdit = Boolean(editBooking)
  const headerImage = tour.bookingImage || tour.tourImageUrl || tour.imageUrl || tour.imageUrls?.[0]
  const durations  = tour.durations  || []
  const mealPlans  = tour.mealPlans  || []
  let startDates = []
  if (tour.startDates?.length > 0) {
    startDates = tour.startDates
  } else if (tour.startDate) {
    startDates = [String(tour.startDate)]
  }

  // Build combined date+duration options  value = "startDate|||duration"
  const dateDurationOptions = useMemo(() => {
    if (startDates.length === 0 && durations.length === 0) return []
    if (durations.length === 0) return startDates.map(d => ({ value: `${d}|||`, label: fmtDate(d) }))
    if (startDates.length === 0) return durations.map(dur => ({ value: `|||${dur}`, label: dur }))
    return startDates.flatMap(d =>
      durations.map(dur => ({ value: `${d}|||${dur}`, label: `${fmtDate(d)}, ${dur}` }))
    )
  }, [startDates, durations])

  const defaultCombo = useMemo(() => {
    if (isEdit) {
      const d   = editBooking.rawDate     || startDates[0] || ''
      const dur = editBooking.rawDuration || durations[0]  || ''
      return `${d}|||${dur}`
    }
    return dateDurationOptions[0]?.value || ''
  }, [])

  const [combo, setCombo]       = useState(initialCombo || defaultCombo)
  const [adults, setAdults]     = useState(isEdit ? (editBooking.rawAdults || 1) : (initialAdults || 1))
  const [children, setChildren] = useState(isEdit ? (editBooking.rawChildren || 0) : (initialChildren || 0))
  const [selectedMealPlans, setSelectedMealPlans] = useState(() =>
    parseMealPlanSelection(
      isEdit ? (editBooking.rawMealPlan || mealPlans[0] || '') : (initialMealPlan || mealPlans[0] || ''),
      mealPlans,
    )
  )
  const [personalDetails, setPersonalDetails] = useState(() => {
    if (isEdit && editBooking.personalDetails?.length) {
      return editBooking.personalDetails.map(p => ({ firstName: p.firstName || '', lastName: p.lastName || '' }))
    }
    return [{ firstName: '', lastName: '' }]
  })
  const [personalDetailErrors, setPersonalDetailErrors] = useState(() =>
    (isEdit && editBooking.personalDetails?.length
      ? editBooking.personalDetails.map(() => ({ firstName: null, lastName: null }))
      : [{ firstName: null, lastName: null }])
  )
  const [submitting, setSubmitting] = useState(false)
  const [error, setError]           = useState(null)
  const [mealError, setMealError]   = useState(null)

  const startDate = combo.split('|||')[0] || ''
  const duration  = combo.split('|||')[1] || ''
  const maxAdults = tour.guestQuantity?.adultsMaxValue || 10
  const maxChildren = tour.guestQuantity?.childrenMaxValue || 5
  const maxGuests = tour.guestQuantity?.totalMaxVelue || (maxAdults + maxChildren)
  const totalAdultCapacity = tour.maxGuests || maxAdults
  const filledAdults = tour.bookedGuests || 0
  const availableAdultSpots = Math.max(0, tour.availableAdultSpots ?? (totalAdultCapacity - filledAdults))
  const originalBookedAdults = isEdit ? (editBooking.rawAdults || adults) : 0
  const editableAdultAllowance = isEdit ? availableAdultSpots + originalBookedAdults : availableAdultSpots
  const adultCapacityLimit = Math.max(1, Math.min(maxAdults, editableAdultAllowance || maxAdults))
  const previewFilledAdults = Math.max(0, filledAdults - originalBookedAdults + adults)
  const previewLeftAdults = Math.max(0, totalAdultCapacity - previewFilledAdults)
  const mealPlan = useMemo(() => selectedMealPlans.join(' + '), [selectedMealPlans])

  // Sync personal detail rows with adults count
  useEffect(() => {
    setPersonalDetails(prev => {
      const next = [...prev]
      while (next.length < adults) next.push({ firstName: '', lastName: '' })
      while (next.length > adults) next.pop()
      return next
    })
    setPersonalDetailErrors(prev => {
      const next = [...prev]
      while (next.length < adults) next.push({ firstName: null, lastName: null })
      while (next.length > adults) next.pop()
      return next
    })
  }, [adults])

  const totalPrice = useMemo(
    () => calcTotal(tour, duration, adults, children, selectedMealPlans),
    [tour, duration, adults, children, selectedMealPlans]
  )

  const freeCancelDateISO = useMemo(() => {
    if (!startDate) return null
    try {
      const d = new Date(startDate + 'T00:00:00')
      d.setDate(d.getDate() - 10)
      return d.toISOString().slice(0, 10)
    } catch { return null }
  }, [startDate])

  const updatePD = (idx, field, val) => {
    setPersonalDetails(prev => {
      const next = [...prev]
      next[idx] = { ...next[idx], [field]: val }
      return next
    })
    setPersonalDetailErrors(prev => {
      const next = [...prev]
      const row = next[idx] || { firstName: null, lastName: null }
      next[idx] = { ...row, [field]: validateName(field === 'firstName' ? 'First name' : 'Last name', val) }
      return next
    })
  }

  const handleAdultsChange = (nextAdults) => {
    const limitedAdults = Math.max(1, Math.min(adultCapacityLimit, nextAdults))
    const allowedAdults = Math.min(limitedAdults, Math.max(1, maxGuests - children))
    setAdults(allowedAdults)
  }

  const handleChildrenChange = (nextChildren) => {
    const limitedChildren = Math.max(0, Math.min(maxChildren, nextChildren))
    const allowedChildren = Math.min(limitedChildren, Math.max(0, maxGuests - adults))
    setChildren(allowedChildren)
  }

  const handleToggleMeal = (meal) => {
    setSelectedMealPlans((prev) => {
      if (prev.includes(meal)) {
        return prev.filter((item) => item !== meal)
      }
      return [...prev, meal]
    })
    setMealError(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    if (selectedMealPlans.length === 0) {
      setMealError('Select at least 1 meal option.')
      return
    }
    const nextErrors = personalDetails.map((pd) => ({
      firstName: validateName('First name', pd.firstName),
      lastName: validateName('Last name', pd.lastName),
    }))
    setPersonalDetailErrors(nextErrors)
    if (nextErrors.some((row) => row.firstName || row.lastName)) {
      return
    }
    setSubmitting(true)
    try {
      if (isEdit) {
        const res = await updateBooking(editBooking.id, { startDate, duration, adults, children, mealPlan, personalDetails })
        onSuccess({ isEdit: true, pendingConfirmation: Boolean(res?.pendingConfirmation), tourName: tour.name, destination: tour.destination, startDate, duration, mealPlan, adults, children, totalPrice: res?.totalPrice || totalPrice, freeCancellationDate: res?.freeCancellationDate || freeCancelDateISO })
      } else {
        const result = await createBooking({ tourId: tour.id, startDate, duration, adults, children, mealPlan, personalDetails })
        onSuccess(result)
      }
    } catch (err) {
      const msg = err?.response?.data?.message || err?.response?.data?.error || 'Something went wrong.'
      setError(msg)
    } finally {
      setSubmitting(false)
    }
  }

  let buttonLabel = 'Book the tour'
  if (submitting) buttonLabel = 'Processing…'
  else if (isEdit) buttonLabel = 'Save changes'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 overflow-y-auto py-6">
      <div className="relative w-full max-w-lg rounded-lg bg-white shadow-xl mx-4 max-h-[90vh] flex flex-col">

        {/* Header with image */}
        <div className="flex items-start gap-4 px-6 pt-6 pb-1 shrink-0">
          {headerImage && (
            <div className="h-[60px] w-[60px] shrink-0 overflow-hidden rounded-lg bg-gray-100">
              <img src={headerImage} alt={tour.name} className="h-full w-full object-cover" />
            </div>
          )}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="text-[18px] font-bold text-[var(--color-text)]">
                {tour.hotelName || tour.name}
              </h2>
              {tour.rating && (
                <span className="flex items-center gap-1 text-sm font-semibold text-[var(--color-primary)]">
                  <svg className="h-3.5 w-3.5 fill-current" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
                  {Number(tour.rating).toFixed(1)}
                </span>
              )}
            </div>
            {tour.destination && (
              <p className="mt-0.5 text-xs text-[var(--color-muted)]">{tour.destination}</p>
            )}
          </div>
          <button type="button" onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--color-muted)] hover:bg-gray-100 shrink-0">
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0 overflow-hidden">

          {/* Scrollable fields */}
          <div className="px-6 pt-4 pb-2 space-y-5 overflow-y-auto flex-1 min-h-0">

            {/* Personal details — one section per adult */}
            {personalDetails.map((pd, idx) => (
              <div key={idx}>
                <h3 className="mb-3 text-[15px] font-bold text-[var(--color-text)]">
                  {personalDetails.length > 1 ? `Personal details (Customer ${idx + 1})` : 'Personal details'}
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor={`firstName-${idx}`} className="mb-1 block text-xs font-semibold text-[var(--color-text)]">First name</label>
                    <input id={`firstName-${idx}`} type="text" placeholder="e.g. Johnson" value={pd.firstName}
                      onChange={e => updatePD(idx, 'firstName', e.target.value)}
                      className={`w-full rounded-md border px-3 py-2.5 text-sm outline-none transition-colors ${personalDetailErrors[idx]?.firstName ? 'border-red-500 text-red-700 focus:border-red-500 hover:border-red-500' : 'border-[var(--color-border)] focus:border-[var(--color-primary)] hover:border-[var(--color-primary)]'}`}
                      required />
                    <p className={`mt-1 text-[11px] ${personalDetailErrors[idx]?.firstName ? 'text-red-600' : 'text-[var(--color-muted)]'}`}>
                      {personalDetailErrors[idx]?.firstName || 'e.g. Johnson'}
                    </p>
                  </div>
                  <div>
                    <label htmlFor={`lastName-${idx}`} className="mb-1 block text-xs font-semibold text-[var(--color-text)]">Last name</label>
                    <input id={`lastName-${idx}`} type="text" placeholder="e.g. Doe" value={pd.lastName}
                      onChange={e => updatePD(idx, 'lastName', e.target.value)}
                      className={`w-full rounded-md border px-3 py-2.5 text-sm outline-none transition-colors ${personalDetailErrors[idx]?.lastName ? 'border-red-500 text-red-700 focus:border-red-500 hover:border-red-500' : 'border-[var(--color-border)] focus:border-[var(--color-primary)] hover:border-[var(--color-primary)]'}`}
                      required />
                    <p className={`mt-1 text-[11px] ${personalDetailErrors[idx]?.lastName ? 'text-red-600' : 'text-[var(--color-muted)]'}`}>
                      {personalDetailErrors[idx]?.lastName || 'e.g. Doe'}
                    </p>
                  </div>
                </div>
              </div>
            ))}

            {/* Tour details */}
            <div>
              <h3 className="mb-3 text-[15px] font-bold text-[var(--color-text)]">Tour details</h3>
              <div className="space-y-3">
                <IconSelect icon={<CalendarIcon />} value={combo} onChange={e => setCombo(e.target.value)}>
                  {dateDurationOptions.length > 0
                    ? dateDurationOptions.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)
                    : <option value="">No dates available</option>
                  }
                </IconSelect>

                <GuestSelector
                  adults={adults}
                  childrenCount={children}
                  maxAdults={adultCapacityLimit}
                  maxChildren={maxChildren}
                  maxGuests={maxGuests}
                  filledAdults={previewFilledAdults}
                  leftAdults={previewLeftAdults}
                  totalAdults={totalAdultCapacity}
                  onAdultsChange={handleAdultsChange}
                  onChildrenChange={handleChildrenChange}
                />

                <MealSelector
                  mealPlans={mealPlans}
                  selectedMealPlans={selectedMealPlans}
                  onToggleMeal={handleToggleMeal}
                  error={mealError}
                />
              </div>
            </div>

            {/* spacer so dropdown has room to expand before hitting the footer */}
            <div className="h-2" />
          </div>

          {/* Sticky footer — always visible, never scrolls away */}
          <div className="shrink-0 border-t border-[var(--color-border)] px-6 pb-6 pt-4 space-y-3">
            <div className="flex justify-end text-sm font-bold text-[var(--color-text)]">
              Total price:&nbsp;<span>{totalPrice}</span>
            </div>

            {error && (
              <p className="rounded-lg bg-red-50 px-4 py-2 text-sm text-red-600">{error}</p>
            )}

            <button type="submit" disabled={submitting}
              className="w-full rounded-[10px] bg-[var(--color-primary)] py-3 text-sm font-semibold text-white hover:bg-[var(--color-primary-hover)] hover:shadow-md active:scale-[0.98] transition-all disabled:opacity-60">
              {buttonLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

BookingFormModal.propTypes = {
  tour: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    bookingImage: PropTypes.string,
    tourImageUrl: PropTypes.string,
    imageUrl: PropTypes.string,
    imageUrls: PropTypes.arrayOf(PropTypes.string),
    durations: PropTypes.arrayOf(PropTypes.string),
    mealPlans: PropTypes.arrayOf(PropTypes.string),
    startDates: PropTypes.arrayOf(PropTypes.string),
    maxGuests: PropTypes.number,
    maxAdults: PropTypes.number,
    maxChildren: PropTypes.number,
    name: PropTypes.string,
    destination: PropTypes.string,
    prices: PropTypes.object,
    startDate: PropTypes.string,
    guestQuantity: PropTypes.object,
    bookedGuests: PropTypes.number,
    availableAdultSpots: PropTypes.number,
    hotelName: PropTypes.string,
    rating: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    price: PropTypes.oneOfType([PropTypes.string, PropTypes.object]),
    pricePerPerson: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    mealSupplementsPerDay: PropTypes.object,
  }).isRequired,
  editBooking: PropTypes.object,
  onClose: PropTypes.func.isRequired,
  onSuccess: PropTypes.func,
  initialAdults: PropTypes.number,
  initialChildren: PropTypes.number,
  initialCombo: PropTypes.string,
  initialMealPlan: PropTypes.string,
}