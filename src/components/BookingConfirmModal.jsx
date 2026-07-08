import PropTypes from 'prop-types'

function formatFreeCancelDate(raw) {
  if (!raw) return null
  // If it's already a formatted string like "May 22, 2026", return as-is
  if (typeof raw === 'string' && /^[A-Z][a-z]+ \d/.test(raw)) return raw
  // ISO date like "2026-05-22"
  try {
    const d = new Date(raw + 'T00:00:00')
    if (isNaN(d.getTime())) return null
    return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
  } catch {
    return null
  }
}

export default function BookingConfirmModal({ data, onClose }) {
  const freeCancelDate = formatFreeCancelDate(data?.freeCancellationDate)
  const isPendingCustomerConfirmation = Boolean(data?.pendingConfirmation)

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="relative w-full max-w-lg rounded-lg bg-white shadow-xl mx-4 p-6">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full text-[var(--color-muted)] hover:bg-gray-100"
        >
          <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
            <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        <h2 className="mb-4 text-[18px] font-bold text-[var(--color-text)]">Booking confirmation</h2>

        {freeCancelDate && (
          <div className="mb-4 rounded-lg bg-yellow-50 px-4 py-3 text-sm text-yellow-800">
            Free cancellation is possible until {freeCancelDate}.
          </div>
        )}

        <p className="text-sm text-[var(--color-text)] leading-relaxed">
          You have booked a tour at{' '}
          <strong>{data?.tourName}</strong>,{' '}
          starting date{' '}
          <strong>
            {data?.startDate
              ? new Date(data.startDate + 'T00:00:00').toLocaleDateString('en-US', {
                  month: 'long', day: 'numeric', year: 'numeric',
                })
              : ''}{' '}
            ({data?.duration})
          </strong>
          ,{' '}
          <strong>{data?.mealPlan}</strong>{' '}
          for{' '}
          <strong>
            {data?.adults} adult{data?.adults !== 1 ? 's' : ''}
          </strong>{' '}
          successfully.
        </p>

        <p className="mt-3 text-sm text-[var(--color-text)]">
          {isPendingCustomerConfirmation
            ? 'Waiting for customer confirmation.'
            : 'Please upload your travel documents to the booking on the "My Tours" page and wait for the Travel Agent to contact you.'}
        </p>

        <button
          onClick={onClose}
          className="mt-5 w-full rounded-[10px] bg-[var(--color-primary)] py-3 text-sm font-semibold text-white hover:bg-[var(--color-primary-hover)] hover:shadow-md active:scale-[0.98] transition-all"
        >
          Done
        </button>
      </div>
    </div>
  )
}

BookingConfirmModal.propTypes = {
  data: PropTypes.shape({
    freeCancellationDate: PropTypes.string,
    pendingConfirmation: PropTypes.bool,
    tourName: PropTypes.string,
    startDate: PropTypes.string,
    duration: PropTypes.string,
    mealPlan: PropTypes.string,
    adults: PropTypes.number,
  }),
  onClose: PropTypes.func.isRequired,
}
