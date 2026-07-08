import PropTypes from 'prop-types'
import tourImage1 from '../assets/tour-image-1.png'
import tourImage2 from '../assets/tour-image-2.png'
import tourImage3 from '../assets/tour-image-3.png'
import tourImage4 from '../assets/tour-image-4.png'
import tourImage5 from '../assets/tour-image-5.png'
import tourImage6 from '../assets/tour-image-6.png'

const TOUR_IMAGES = {
  'tour-image-1.png': tourImage1,
  'tour-image-2.png': tourImage2,
  'tour-image-3.png': tourImage3,
  'tour-image-4.png': tourImage4,
  'tour-image-5.png': tourImage5,
  'tour-image-6.png': tourImage6,
}

const STEPS = ['Booked', 'Confirmed', 'Started', 'Finished']
const STATUS_MAP = { BOOKED: 0, CONFIRMED: 1, STARTED: 2, FINISHED: 3, CANCELLED: -1, CANCELED: -1 }

function getLocalImage(imageUrl) {
  if (!imageUrl) return tourImage1
  for (const [key, val] of Object.entries(TOUR_IMAGES)) {
    if (imageUrl.includes(key)) return val
  }
  return tourImage1
}

function StatusStepper({ status, canceledFromState }) {
  const isCancelled = status === 'CANCELLED' || status === 'CANCELED'

  if (isCancelled) {
    const cancelSteps = canceledFromState === 'CONFIRMED'
      ? ['Booked', 'Confirmed', 'Cancelled']
      : ['Booked', 'Cancelled']
    return (
      <div className="mb-4 flex w-full">
        <div className="flex" style={{ width: cancelSteps.length === 2 ? '50%' : '75%' }}>
          {cancelSteps.map((step, idx) => {
            const isFirst = idx === 0
            const isCancelledStep = step === 'Cancelled'
            const borderColor = isCancelledStep ? '#dc2626' : 'var(--color-primary)'
            const textColor = isCancelledStep ? '#dc2626' : 'var(--color-primary)'
            return (
              <div key={step} className="relative flex h-8 flex-1 items-center"
                   style={{ minWidth: 0, marginLeft: isFirst ? 0 : -10, zIndex: idx + 1 }}>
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
                <div className="relative flex w-full items-center justify-center text-[11px] font-bold"
                     style={{ color: textColor, paddingLeft: isFirst ? 4 : 16 }}>
                  <span className="flex items-center gap-1 truncate">
                    <svg className="h-3 w-3 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={3}>
                      {isCancelledStep ? (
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

  function getStepPath(isFirst, isLast) {
    if (isFirst && isLast) return 'M0,0 L200,0 L200,32 L0,32 Z'
    if (isFirst) return 'M0,0 L188,0 L200,16 L188,32 L0,32 Z'
    if (isLast) return 'M0,0 L200,0 L200,32 L0,32 L12,16 Z'
    return 'M0,0 L188,0 L200,16 L188,32 L0,32 L12,16 Z'
  }

  const currentStep = STATUS_MAP[status] ?? -1
  return (
    <div className="mb-4 flex w-full">
      {STEPS.map((step, idx) => {
        const filled = idx <= currentStep
        const isFirst = idx === 0
        const isLast = idx === STEPS.length - 1
        return (
          <div key={step} className="relative flex h-8 flex-1 items-center"
               style={{ minWidth: 0, marginLeft: isFirst ? 0 : -10, zIndex: idx + 1 }}>
            <svg className="absolute inset-0 h-full w-full" viewBox="0 0 200 32" preserveAspectRatio="none">
              <path
                d={getStepPath(isFirst, isLast)}
                fill="#ffffff"
                stroke={filled ? 'var(--color-primary)' : '#d1d5db'}
                strokeWidth="1.5"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
            <div className="relative flex w-full items-center justify-center text-[11px] font-bold"
                 style={{ color: filled ? 'var(--color-primary)' : '#9ca3af', paddingLeft: isFirst ? 4 : 16, paddingRight: isLast ? 4 : 12 }}>
              <span className="flex items-center gap-1 truncate">
                {filled && (
                  <svg className="h-3 w-3 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={3}>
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
  status: PropTypes.string,
  canceledFromState: PropTypes.string,
}

function formatDate(dateStr) {
  if (!dateStr) return ''
  const normalized = String(dateStr).includes('T') ? dateStr : `${dateStr}T00:00:00`
  const d = new Date(normalized)
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

export default function BookingCard({ booking, onConfirm, onCancel, onEdit, onViewDocuments }) {
  const image = getLocalImage(booking.tourImageUrl)
  const status = booking.status
  const childSuffix = booking.children > 1 ? 'ren' : ''
  const childrenLabel = booking.children > 0 ? `, ${booking.children} child${childSuffix}` : ''
  const guests = `${booking.adults} adult${booking.adults > 1 ? 's' : ''}${childrenLabel}`
  const freeCancellation = booking.freeCancellationUntil && new Date(booking.freeCancellationUntil) > new Date()

  return (
    <div className="rounded-2xl border border-[#c8e7f2] bg-white shadow-[0_4px_14px_rgba(30,127,168,0.12)] p-5">
      {/* Status stepper */}
      <StatusStepper status={status} canceledFromState={booking.canceledFromState} />

      {booking.pendingChanges && (
        <div className="mb-4 rounded-lg border border-[#c8e7f2] bg-[#eef8fc] px-4 py-3 text-[12px] text-[#0b3551]">
          Updated details are shown below and are waiting for customer confirmation.
        </div>
      )}

      {/* Tour info header */}
      <div className="flex gap-4 mb-4">
        <img
          src={image}
          alt={booking.tourName}
          className="h-[68px] w-[92px] rounded-lg object-cover shrink-0"
        />
        <div>
          <h3 className="text-[15px] font-bold text-[var(--color-text)]">{booking.tourName}</h3>
          <div className="flex items-center gap-1 text-xs text-[var(--color-muted)]">
            <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
            {booking.tourDestination}
          </div>
        </div>
      </div>

      {/* Details grid */}
      <div className="grid grid-cols-2 gap-x-8 gap-y-1 mb-4">
        <div>
          <div className="text-[13px] font-bold text-[#0b3551] mb-3">Tour details</div>
          <div className="space-y-1.5 text-[13px] text-[var(--color-text)]">
            <div className="flex items-center gap-1.5">
              <svg className="h-4 w-4 text-[var(--color-muted)] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
              {formatDate(booking.startDate)} ({booking.duration})
            </div>
            <div className="flex items-center gap-1.5">
              <svg className="h-4 w-4 text-[var(--color-muted)] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <path d="M18 8h1a4 4 0 010 8h-1" />
                <path d="M2 8h16v9a4 4 0 01-4 4H6a4 4 0 01-4-4V8z" />
                <line x1="6" y1="1" x2="6" y2="4" />
                <line x1="10" y1="1" x2="10" y2="4" />
                <line x1="14" y1="1" x2="14" y2="4" />
              </svg>
              {booking.mealPlan}
            </div>
            <div className="flex items-center gap-1.5">
              <svg className="h-4 w-4 text-[var(--color-muted)] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <line x1="12" y1="1" x2="12" y2="23" />
                <path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6" />
              </svg>
              Total price <span className="font-bold">{booking.totalPrice}</span>
            </div>
          </div>
        </div>
        <div>
          <div className="text-[13px] font-bold text-[#0b3551] mb-3">Customer details</div>
          <div className="space-y-1.5 text-[13px] text-[var(--color-text)]">
            <div className="flex items-center gap-1.5">
              <svg className="h-4 w-4 text-[var(--color-muted)] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
              {booking.customerName} ({guests})
            </div>
            <div className="flex items-center gap-1.5">
              <svg className="h-4 w-4 text-[var(--color-muted)] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                <polyline points="22,6 12,13 2,6" />
              </svg>
              {booking.customerEmail}
            </div>
            <div className="flex items-center gap-1.5">
              <svg className="h-4 w-4 text-[var(--color-muted)] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
                <polyline points="14 2 14 8 20 8" />
              </svg>
              <button type="button" onClick={(e) => { e.preventDefault(); onViewDocuments?.(booking.id) }} className="text-[var(--color-primary)] hover:underline bg-transparent border-none p-0 cursor-pointer text-[13px]">
                Documents uploaded: {booking.documents || '0 items'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Footer: cancellation info + action buttons */}
      <div className="flex items-center justify-between mt-2 pt-3 border-t border-gray-100">
        <div>
          {freeCancellation && (
            <div className="flex items-center gap-1.5 text-xs text-[var(--color-success)]">
              <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <path d="M22 11.08V12a10 10 0 11-5.93-9.14" />
                <polyline points="22 4 12 14.01 9 11.01" />
              </svg>
              Free cancellation until {formatDate(booking.freeCancellationUntil)}
            </div>
          )}
        </div>
        <div className="flex gap-2">
          {status === 'BOOKED' && (
            <>
              <button
                onClick={onCancel}
                className="border border-[var(--color-primary)] bg-white px-4 py-2 text-xs font-semibold text-[var(--color-primary)] hover:bg-blue-50 transition-colors"
                style={{ borderRadius: '10px' }}
              >
                Cancel
              </button>
              <button
                onClick={onEdit}
                className="border border-[var(--color-primary)] px-4 py-2 text-xs font-semibold text-[var(--color-primary)] hover:bg-blue-50 transition-colors"
                style={{ borderRadius: '10px' }}
              >
                Edit
              </button>
              <button
                onClick={onConfirm}
                className="bg-[var(--color-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--color-primary-hover)] transition-colors"
                style={{ borderRadius: '10px' }}
              >
                Check and confirm
              </button>
            </>
          )}
          {status === 'CONFIRMED' && (
            <button
              onClick={onCancel}
              className="border border-[var(--color-primary)] bg-white px-4 py-2 text-xs font-semibold text-[var(--color-primary)] hover:bg-blue-50 transition-colors"
              style={{ borderRadius: '10px' }}
            >
              Cancel
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

BookingCard.propTypes = {
  booking: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    tourImageUrl: PropTypes.string,
    tourName: PropTypes.string,
    tourDestination: PropTypes.string,
    status: PropTypes.string,
    adults: PropTypes.number,
    children: PropTypes.number,
    startDate: PropTypes.string,
    duration: PropTypes.string,
    mealPlan: PropTypes.string,
    totalPrice: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    customerName: PropTypes.string,
    customerEmail: PropTypes.string,
    documents: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    freeCancellationUntil: PropTypes.string,
    canceledFromState: PropTypes.string,
    pendingChanges: PropTypes.bool,
  }).isRequired,
  onConfirm: PropTypes.func,
  onCancel: PropTypes.func,
  onEdit: PropTypes.func,
  onViewDocuments: PropTypes.func,
}