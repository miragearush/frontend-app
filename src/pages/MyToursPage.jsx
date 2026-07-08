import { useEffect, useRef, useState } from 'react'
import PropTypes from 'prop-types'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.jsx'
import { fetchMyBookings } from '../api/bookings.js'
import { fetchTourById } from '../api/tours.js'
import Navbar from '../components/Navbar.jsx'
import CancelConfirmModal from '../components/CancelConfirmModal.jsx'
import BookingFormModal from '../components/BookingFormModal.jsx'
import BookingConfirmModal from '../components/BookingConfirmModal.jsx'
import UploadDocumentsModal from '../components/UploadDocumentsModal.jsx'
import FeedbackModal from '../components/FeedbackModal.jsx'
import Toast from '../components/Toast.jsx'
import PendingChangesModal from '../components/PendingChangesModal.jsx'

const TABS = ['All tours', 'Booked', 'Confirmed', 'Started', 'Finished', 'Canceled']
const STATE_MAP = {
  Booked: 'BOOKED',
  Confirmed: 'CONFIRMED',
  Started: 'STARTED',
  Finished: 'FINISHED',
  Canceled: 'CANCELED',
}

const STEPS = ['Booked', 'Confirmed', 'Started', 'Finished']
const STEP_ORDER = { BOOKED: 0, CONFIRMED: 1, STARTED: 2, FINISHED: 3, CANCELED: -1, CANCELLED: -1 }

function formatDisplayDate(iso) {
  if (!iso) return ''
  try {
    const value = String(iso).includes('T') ? iso : `${iso}T00:00:00`
    return new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  } catch {
    return iso
  }
}

const countTravelers = (booking) => {
  const adults = booking.rawAdults || 1
  const children = booking.rawChildren || 0
  return Math.max(1, adults + children)
}

const buildPendingSignature = (booking) => {
  if (!booking?.pendingChanges) return null
  const pending = booking.pendingChanges
  return JSON.stringify({
    id: booking.id,
    startDate: pending.startDate || '',
    duration: pending.duration || '',
    adults: pending.adults ?? null,
    children: pending.children ?? null,
    mealPlan: pending.mealPlan || '',
    totalPrice: pending.totalPrice || '',
    freeCancellationDate: pending.freeCancellationDate || '',
    names: (pending.personalDetails || []).map((pd) => `${pd.firstName || ''}|${pd.lastName || ''}`),
  })
}

function StatusStepper({ state, canceledFromState }) {
  const current = STEP_ORDER[state] ?? -1

  if (state === 'CANCELED' || state === 'CANCELLED') {
    // 3 boxes at 75% width (same per-box size as the 4-step row), right 25% left empty
    const cancelSteps = canceledFromState === 'CONFIRMED'
      ? ['Booked', 'Confirmed', 'Canceled']
      : ['Booked', 'Canceled']
    return (
      <div className="mb-5 flex w-full">
        <div className="flex" style={{ width: cancelSteps.length === 2 ? '50%' : '75%' }}>
          {cancelSteps.map((step, idx) => {
            const isFirst = idx === 0
            const isCanceled = step === 'Canceled'
            const borderColor = isCanceled ? '#dc2626' : 'var(--color-primary)'
            const textColor = isCanceled ? '#dc2626' : 'var(--color-primary)'

            return (
              <div key={step} className="relative flex h-8 flex-1 items-center" style={{ minWidth: 0, marginLeft: isFirst ? 0 : -10, zIndex: idx + 1 }}>
                <svg className="absolute inset-0 h-full w-full" viewBox="0 0 200 32" preserveAspectRatio="none">
                  <path
                    d={isFirst
                      ? 'M0,0 L188,0 L200,16 L188,32 L0,32 Z'
                      : 'M0,0 L188,0 L200,16 L188,32 L0,32 L12,16 Z'}
                    fill="#ffffff"
                    stroke={borderColor}
                    strokeWidth="1.5"
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>
                <div className="relative flex w-full items-center justify-center text-[12px] font-bold" style={{ color: textColor, paddingLeft: isFirst ? 0 : 14 }}>
                  <span className="flex items-center gap-1.5">
                    <svg className="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5}>
                      {isCanceled ? (
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                      ) : (
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      )}
                    </svg>
                    {step}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  return (
    <div className="mb-5 flex w-full">
      {STEPS.map((step, idx) => {
        const filled = idx <= current
        const isFirst = idx === 0
        const borderColor = filled ? 'var(--color-primary)' : '#cbd5e1'
        const textColor = filled ? 'var(--color-primary)' : '#9aa6b2'

        return (
          <div key={step} className="relative flex h-8 flex-1 items-center" style={{ minWidth: 0, marginLeft: isFirst ? 0 : -10, zIndex: idx + 1 }}>
            <svg className="absolute inset-0 h-full w-full" viewBox="0 0 200 32" preserveAspectRatio="none">
              <path
                d={isFirst
                  ? 'M0,0 L188,0 L200,16 L188,32 L0,32 Z'
                  : 'M0,0 L188,0 L200,16 L188,32 L0,32 L12,16 Z'}
                fill="#ffffff"
                stroke={borderColor}
                strokeWidth="1.5"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
            <div className="relative flex w-full items-center justify-center text-[12px] font-bold" style={{ color: textColor, paddingLeft: isFirst ? 0 : 14 }}>
              <span className="flex items-center gap-1.5">
                {filled && (
                  <svg className="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                )}
                {step}
              </span>
            </div>
          </div>
        )
      })}
    </div>
  )
}

StatusStepper.propTypes = {
  state: PropTypes.string.isRequired,
  canceledFromState: PropTypes.string,
}

function BookingCard({ booking, onCancel, onEdit, onUpload, onFeedback, onReviewChanges, userEmail }) {
  const pending = booking.pendingChanges
  const canCancel  = ['BOOKED', 'CONFIRMED'].includes(booking.state)
  const canEdit    = ['BOOKED', 'CONFIRMED'].includes(booking.state)
  const displayAdults = pending?.adults ?? booking.rawAdults ?? 1
  const displayChildren = pending?.children ?? booking.rawChildren ?? 0
  const displayPersonalDetails = pending?.personalDetails?.length ? pending.personalDetails : booking.personalDetails
  const pd = displayPersonalDetails?.[0]
  const customerName = pd ? `${pd.firstName} ${pd.lastName}` : 'Guest'
  const adultsCount = displayAdults
  const childrenCount = displayChildren
  const displayMealPlan = pending?.mealPlan || booking.tourDetails?.mealPlan
  const displayTotalPrice = pending?.totalPrice || booking.tourDetails?.totalPrice
  const displayDuration = pending?.duration || booking.rawDuration
  const formattedStartDate = pending?.startDate ? formatDisplayDate(pending.startDate) : ''
  const durationSuffix = displayDuration ? ` (${displayDuration})` : ''
  const displayDate = pending?.startDate
    ? `${formattedStartDate}${durationSuffix}`
    : booking.tourDetails?.date
  const displayFreeCancellationDate = pending?.freeCancellationDate
    ? formatDisplayDate(pending.freeCancellationDate)
    : booking.freeCancellationDate
  const adultsLabel = adultsCount !== 1 ? 'adults' : 'adult'
  const childrenLabel = childrenCount !== 1 ? 'children' : 'child'
  const childrenSuffix = childrenCount > 0 ? `, ${childrenCount} ${childrenLabel}` : ''
  const travelerSummary = `${customerName} (${adultsCount} ${adultsLabel}${childrenSuffix})`

  return (
    <div className="rounded-lg border border-[#c8e7f2] bg-white p-6 shadow-[0_4px_14px_rgba(30,127,168,0.14)]">
      <StatusStepper state={booking.state} canceledFromState={booking.canceledFromState} />

      {booking.pendingChanges && (
        <div className="mb-5 rounded-xl border border-[#c8e7f2] bg-[#eef8fc] px-4 py-3 text-[13px] text-[#0b3551]">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-bold">Travel agent updated this booking</p>
              <p className="mt-1 text-[12px] text-[#42647a]">
                Review the updated dates, travelers, meal plan, total price, and cancellation details.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onReviewChanges(booking)}
              className="shrink-0 rounded-[10px] border border-[var(--color-primary)] bg-white px-4 py-2 text-[12px] font-bold text-[var(--color-primary)] hover:bg-blue-50 transition-all"
            >
              Review changes
            </button>
          </div>
        </div>
      )}

      <div className="flex gap-4">
        {/* Image */}
        <div className="h-[68px] w-[92px] shrink-0 overflow-hidden rounded-lg bg-gray-100">
          {booking.tourImageUrl && (
            <img src={booking.tourImageUrl} alt={booking.name} className="h-full w-full object-cover" />
          )}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <h3 className="text-[16px] font-bold text-[#0b3551] truncate">{booking.name}</h3>
          <div className="mt-1 flex items-center gap-1.5 text-[12px] text-[var(--color-muted)]">
            <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" /><circle cx="12" cy="10" r="3" />
            </svg>
            {booking.destination}
          </div>
        </div>
      </div>

      {/* Details grid */}
      <div className="mt-7 grid grid-cols-2 gap-x-10 gap-y-2 text-[13px] text-[#0b3551]">
        <div>
          <p className="mb-5 text-[14px] font-bold text-[#0b3551]">Tour details</p>
          {displayDate && (
            <div className="mb-2 flex items-center gap-2">
              <svg className="h-4 w-4 shrink-0 text-[#42647a]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
              </svg>
              {displayDate}
            </div>
          )}
          {displayMealPlan && (
            <div className="mb-2 flex items-center gap-2">
              <svg className="h-4 w-4 shrink-0 text-[#42647a]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 002-2V2"/><path d="M7 2v20"/><path d="M21 15V2v0a5 5 0 00-5 5v6c0 1.1.9 2 2 2h3zm0 0v7"/>
              </svg>
              {displayMealPlan}
            </div>
          )}
          {displayTotalPrice && (
            <div className="mb-2 flex items-center gap-2">
              <svg className="h-4 w-4 shrink-0 text-[#42647a]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/>
              </svg>
              Total price <strong className="ml-1">{displayTotalPrice}</strong>
            </div>
          )}
          <div className="mb-2 flex items-center gap-2">
            <svg className="h-4 w-4 shrink-0 text-[#42647a]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/>
            </svg>
            {travelerSummary}
          </div>
          {booking.tourDetails?.documents !== undefined && (
            <div className="flex items-center gap-2">
              <svg className="h-4 w-4 shrink-0 text-[#42647a]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/>
              </svg>
              <button
                type="button"
                onClick={() => onUpload(booking)}
                className="text-[var(--color-primary)] hover:underline"
              >
                Documents uploaded: {booking.tourDetails.documents}
              </button>
            </div>
          )}
        </div>

        <div>
          <p className="mb-5 text-[14px] font-bold text-[#0b3551]">Travel agent</p>
          {booking.travelAgent?.name && (
            <div className="mb-2 flex items-center gap-2">
              <svg className="h-4 w-4 shrink-0 text-[#42647a]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/>
              </svg>
              {booking.travelAgent.name}
            </div>
          )}
          {booking.travelAgent?.email && (
            <div className="mb-2 flex items-center gap-2">
              <svg className="h-4 w-4 shrink-0 text-[#42647a]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>
              </svg>
              {booking.travelAgent.email}
            </div>
          )}
          {booking.travelAgent?.phone && (
            <div className="mb-2 flex items-center gap-2">
              <svg className="h-4 w-4 shrink-0 text-[#42647a]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z"/>
              </svg>
              {booking.travelAgent.phone}
            </div>
          )}
          {booking.travelAgent?.messenger && (
            <div className="mb-2 flex items-center gap-2">
              <svg className="h-4 w-4 shrink-0 text-[#42647a]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <path d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z"/>
              </svg>
              {booking.travelAgent.messenger}
            </div>
          )}
        </div>
      </div>

      {/* Action buttons */}
      {(canCancel || booking.state === 'STARTED' || booking.state === 'FINISHED') && (
        <div className="mt-5 border-t border-gray-100 pt-4">
          {displayFreeCancellationDate && canCancel && (
            <div className="mb-3 flex items-center gap-1.5 text-[12px] text-[var(--color-success)]">
              <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <path d="M22 11.08V12a10 10 0 11-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" />
              </svg>
              Free cancellation until {displayFreeCancellationDate}
            </div>
          )}
          <div className="flex flex-wrap justify-end gap-2">
            {canCancel && (
              <button
                onClick={() => onCancel(booking)}
                className="rounded-[10px] border-2 border-[var(--color-primary)] bg-white px-5 py-2 text-[13px] font-bold text-[var(--color-primary)] hover:bg-blue-50 active:scale-[0.97] transition-all">
                Cancel
              </button>
            )}
            {canEdit && (
              <button
                onClick={() => onEdit(booking)}
                className="rounded-[10px] border-2 border-[var(--color-primary)] px-5 py-2 text-[13px] font-bold text-[var(--color-primary)] hover:bg-blue-50 active:scale-[0.97] transition-all">
                Edit
              </button>
            )}
            {canCancel && (
              <button
                onClick={() => onUpload(booking)}
                className="rounded-[10px] bg-[var(--color-primary)] px-5 py-2 text-[13px] font-bold text-white hover:bg-[var(--color-primary-hover)] hover:shadow-md active:scale-[0.97] transition-all">
                {booking.tourDetails?.documents && booking.tourDetails.documents !== '0 items' ? 'Update documents' : 'Upload documents'}
              </button>
            )}
            {(booking.state === 'STARTED' || booking.state === 'FINISHED') && (
              <button
                onClick={() => onFeedback(booking)}
                className="rounded-[10px] bg-[var(--color-primary)] px-6 py-2 text-[13px] font-bold text-white hover:bg-[var(--color-primary-hover)] hover:shadow-md active:scale-[0.97] transition-all">
                {booking.hasReview ? 'Update feedback' : 'Give feedback'}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

BookingCard.propTypes = {
  booking: PropTypes.object.isRequired,
  onCancel: PropTypes.func,
  onEdit: PropTypes.func,
  onReviewChanges: PropTypes.func,
  userEmail: PropTypes.string,
  onFeedback: PropTypes.func,
  onUpload: PropTypes.func,
}

export default function MyToursPage() {
  const { user } = useAuth()
  const navigate  = useNavigate()
  const [bookings, setBookings]       = useState([])
  const [loading, setLoading]         = useState(true)
  const [activeTab, setActiveTab]     = useState('All tours')
  const [cancelTarget, setCancelTarget] = useState(null)
  const [editTarget, setEditTarget]   = useState(null)
  const [editTour, setEditTour]       = useState(null)
  const [confirmData, setConfirmData] = useState(null)
  const [uploadTarget, setUploadTarget] = useState(null)
  const [showUploadToast, setShowUploadToast] = useState(false)
  const [feedbackTarget, setFeedbackTarget] = useState(null)
  const [showFeedbackToast, setShowFeedbackToast] = useState(false)
  const [pendingChangesBooking, setPendingChangesBooking] = useState(null)
  const [showChangesToast, setShowChangesToast] = useState(false)
  const [changesToastMessage, setChangesToastMessage] = useState('')
  const [dismissedPendingSignature, setDismissedPendingSignature] = useState(null)
  const pendingModalRef = useRef(null)
  const dismissedPendingSignatureRef = useRef(null)

  useEffect(() => {
    pendingModalRef.current = pendingChangesBooking
  }, [pendingChangesBooking])

  useEffect(() => {
    dismissedPendingSignatureRef.current = dismissedPendingSignature
  }, [dismissedPendingSignature])

  const reloadBookings = async ({ openPending = false } = {}) => {
    if (!user?.email) return
    const data = await fetchMyBookings(user.email)
    const nextBookings = data.bookings || []
    setBookings(nextBookings)

    const firstPendingBooking = nextBookings.find((booking) => booking.pendingChanges)
    const pendingSignature = buildPendingSignature(firstPendingBooking)
    const currentlyOpenSignature = buildPendingSignature(pendingModalRef.current)
    const dismissedSignature = dismissedPendingSignatureRef.current

    if (!firstPendingBooking) {
      if (pendingModalRef.current) {
        setPendingChangesBooking(null)
      }
      if (dismissedSignature) {
        setDismissedPendingSignature(null)
      }
      return
    }

    if (currentlyOpenSignature === pendingSignature) {
      setPendingChangesBooking(firstPendingBooking)
      return
    }

    if (pendingSignature !== dismissedSignature && (openPending || !pendingModalRef.current)) {
      setPendingChangesBooking(firstPendingBooking)
    }
  }

  useEffect(() => {
    if (!user) { navigate('/sign-in', { replace: true }); return }
    reloadBookings({ openPending: true })
      .catch(() => setBookings([]))
      .finally(() => setLoading(false))
  }, [user, navigate])

  useEffect(() => {
    if (!user?.email) return undefined

    const refreshPendingChanges = () => {
      reloadBookings({ openPending: true }).catch(() => {})
    }

    const intervalId = window.setInterval(refreshPendingChanges, 15000)
    const handleFocus = () => refreshPendingChanges()
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        refreshPendingChanges()
      }
    }

    window.addEventListener('focus', handleFocus)
    document.addEventListener('visibilitychange', handleVisibilityChange)

    return () => {
      window.clearInterval(intervalId)
      window.removeEventListener('focus', handleFocus)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [user?.email])

  const filtered = activeTab === 'All tours'
    ? bookings
    : bookings.filter(b => {
        const target = STATE_MAP[activeTab]
        if (target === 'CANCELED') return b.state === 'CANCELED' || b.state === 'CANCELLED'
        return b.state === target
      })

  const handleCanceled = async () => {
    await reloadBookings()
    setActiveTab('All tours')
    setCancelTarget(null)
  }

  const handleEditSuccess = (result) => {
    setEditTarget(null)
    setEditTour(null)
    setConfirmData(result)
    reloadBookings()
      .catch(() => {})
  }

  const handleEdit = async (booking) => {
    // Try to fetch full tour data from API for accurate price
    try {
      const fullTour = await fetchTourById(booking.tourId)
      setEditTour(fullTour)
    } catch {
      // Fallback: build a minimal tour object from booking data
      const totalStr = booking.tourDetails?.totalPrice || '$0'
      const totalNum = parseInt(String(totalStr).replace(/\D/g, ''), 10) || 0
      const travelerCount = countTravelers(booking)
      const perPerson = Math.round(totalNum / travelerCount)
      const duration = booking.rawDuration || '7 days'
      setEditTour({
        id: booking.tourId,
        name: booking.name,
        destination: booking.destination,
        rating: booking.rating,
        durations: [duration],
        mealPlans: booking.rawMealPlan ? [booking.rawMealPlan] : [],
        startDates: booking.rawDate ? [booking.rawDate] : [],
        price: { [duration]: `$${perPerson}` },
        tourImageUrl: booking.tourImageUrl,
      })
    }
    setEditTarget(booking)
  }

  return (
    <div className="min-h-dvh bg-[var(--color-page-bg)]">
      <Navbar user={user} />

      <main className="mx-auto max-w-[1400px] px-6 pb-12 2xl:max-w-[1600px]">
        <h1 className="mt-8 mb-6 text-center text-[28px] font-bold text-[var(--color-text)]">
          My tours
        </h1>

        {/* Tabs */}
        <div className="mb-6 flex gap-6 border-b border-[var(--color-border)] overflow-x-auto">
          {TABS.map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`
                pb-2 text-sm font-semibold whitespace-nowrap border-b-2 transition-colors
                ${activeTab === tab
                  ? 'border-[var(--color-primary)] text-[var(--color-primary)]'
                  : 'border-transparent text-[var(--color-muted)] hover:text-[var(--color-text)]'}
              `}
            >
              {tab}
            </button>
          ))}
        </div>

        {loading && (
          <div className="py-20 text-center text-[var(--color-muted)]">Loading your tours…</div>
        )}
        {!loading && filtered.length === 0 && (
          <div className="py-20 text-center text-[var(--color-muted)]">
            {activeTab === 'All tours' ? "You have no bookings yet." : `No ${activeTab.toLowerCase()} tours.`}
          </div>
        )}
        {!loading && filtered.length > 0 && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {filtered.map(b => (
              <BookingCard
                key={b.id}
                booking={b}
                onCancel={setCancelTarget}
                onEdit={handleEdit}
                onUpload={setUploadTarget}
                onFeedback={setFeedbackTarget}
                onReviewChanges={setPendingChangesBooking}
                userEmail={user?.email}
              />
            ))}
          </div>
        )}
      </main>

      {cancelTarget && (
        <CancelConfirmModal
          booking={cancelTarget}
          onClose={() => setCancelTarget(null)}
          onCanceled={handleCanceled}
        />
      )}

      {editTarget && editTour && (
        <BookingFormModal
          tour={editTour}
          editBooking={editTarget}
          onClose={() => { setEditTarget(null); setEditTour(null) }}
          onSuccess={handleEditSuccess}
        />
      )}

      {confirmData && (
        <BookingConfirmModal
          data={confirmData}
          onClose={() => setConfirmData(null)}
        />
      )}

      {uploadTarget && (
        <UploadDocumentsModal
          booking={uploadTarget}
          onClose={() => setUploadTarget(null)}
          onSuccess={() => {
            setUploadTarget(null)
            setShowUploadToast(true)
            reloadBookings()
              .catch(() => {})
          }}
        />
      )}

      {showUploadToast && (
        <Toast
          title="Success"
          message="Your document has been uploaded successfully."
          onClose={() => setShowUploadToast(false)}
        />
      )}

      {feedbackTarget && (
        <FeedbackModal
          booking={feedbackTarget}
          onClose={() => setFeedbackTarget(null)}
          onSuccess={(bookingId) => {
            setFeedbackTarget(null)
            setShowFeedbackToast(true)
            setBookings(prev =>
              prev.map(b => b.id === bookingId ? { ...b, hasReview: true } : b)
            )
          }}
        />
      )}

      {showFeedbackToast && (
        <Toast
          title="Success"
          message="Your feedback has been submitted successfully."
          onClose={() => setShowFeedbackToast(false)}
        />
      )}

      {pendingChangesBooking && (
        <PendingChangesModal
          booking={pendingChangesBooking}
          onClose={() => {
            setDismissedPendingSignature(buildPendingSignature(pendingChangesBooking))
            setPendingChangesBooking(null)
          }}
          onAccepted={() => {
            setPendingChangesBooking(null)
            setDismissedPendingSignature(null)
            setChangesToastMessage('Changes confirmed successfully.')
            setShowChangesToast(true)
            reloadBookings({ openPending: true }).catch(() => {})
          }}
          onDeclined={() => {
            setPendingChangesBooking(null)
            setDismissedPendingSignature(null)
            setChangesToastMessage('Changes declined.')
            setShowChangesToast(true)
            reloadBookings({ openPending: true }).catch(() => {})
          }}
        />
      )}

      {showChangesToast && (
        <Toast
          title="Done"
          message={changesToastMessage}
          onClose={() => setShowChangesToast(false)}
        />
      )}
    </div>
  )
}
