import { useState } from 'react'
import PropTypes from 'prop-types'
import { cancelBooking } from '../api/bookings.js'
import ModalOverlay, { ModalCloseButton } from './ModalOverlay.jsx'

const CANCELLATION_REASONS = [
  "Customer's Emergency",
  'Hotel Emergency',
  'Safety concerns',
  'Insufficient bookings',
]

function formatDate(dateStr) {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
}

export default function CancelModal({ booking, onClose, onDone }) {
  const [reason, setReason] = useState(CANCELLATION_REASONS[0])
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const childSuffix = booking.children > 1 ? 'ren' : ''
  const childrenLabel = booking.children > 0 ? `, ${booking.children} child${childSuffix}` : ''
  const guests = `${booking.adults} adult${booking.adults > 1 ? 's' : ''}${childrenLabel}`
  const durationDays = booking.duration?.replace(/\D/g, '') || '7'

  const handleCancel = async () => {
    setLoading(true)
    setError('')
    try {
      await cancelBooking(booking.id, reason)
      onDone()
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to cancel booking')
    } finally {
      setLoading(false)
    }
  }

  return (
    <ModalOverlay onClose={onClose}>
        {/* Header */}
        <div className="flex items-start justify-between mb-1">
          <h2 className="text-lg font-bold text-[var(--color-text)]">Cancel</h2>
          <ModalCloseButton onClose={onClose} />
        </div>

        {/* Booking details */}
        <h3 className="text-sm font-bold text-[var(--color-text)] mt-3 mb-3">Booking details</h3>
        <div className="space-y-2 text-sm">
          <div className="flex">
            <span className="w-36 font-bold text-[var(--color-text)]">Customer:</span>
            <span className="text-[var(--color-text)]">{booking.customerName} ( {guests})</span>
          </div>
          <div className="flex">
            <span className="w-36 font-bold text-[var(--color-text)]">Tour name:</span>
            <span className="text-[var(--color-text)]">{booking.tourName}</span>
          </div>
          <div className="flex">
            <span className="w-36 font-bold text-[var(--color-text)]">Location:</span>
            <span className="text-[var(--color-text)]">{booking.tourDestination}</span>
          </div>
          <div className="flex">
            <span className="w-36 font-bold text-[var(--color-text)]">Start date:</span>
            <span className="text-[var(--color-text)]">{formatDate(booking.startDate)}</span>
          </div>
          <div className="flex">
            <span className="w-36 font-bold text-[var(--color-text)]">Duration:</span>
            <span className="text-[var(--color-text)]">{durationDays} days</span>
          </div>
          <div className="flex">
            <span className="w-36 font-bold text-[var(--color-text)]">Meal plan:</span>
            <span className="text-[var(--color-text)]">{booking.mealPlan}</span>
          </div>
        </div>

        {/* Cancellation reason */}
        <h3 className="text-sm font-bold text-[var(--color-text)] mt-5 mb-2">Cancellation reason</h3>
        <div className="relative">
          <button
            type="button"
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex w-full items-center justify-between rounded-lg border border-[var(--color-border)] bg-white px-4 py-3 text-sm text-[var(--color-text)] hover:border-[var(--color-primary)] transition-colors"
          >
            {reason}
            <svg className={`h-4 w-4 text-[var(--color-muted)] transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </button>
          {dropdownOpen && (
            <div className="absolute left-0 right-0 top-full z-10 mt-1 rounded-lg border border-[var(--color-border)] bg-white shadow-lg">
              {CANCELLATION_REASONS.map((r) => (
                <button
                  key={r}
                  onClick={() => { setReason(r); setDropdownOpen(false) }}
                  className="flex w-full items-center gap-3 px-4 py-3 text-sm text-[var(--color-text)] hover:bg-gray-50"
                >
                  <div className={`h-4 w-4 rounded-full border-2 flex items-center justify-center ${reason === r ? 'border-[var(--color-primary)]' : 'border-[var(--color-border)]'}`}>
                    {reason === r && <div className="h-2 w-2 rounded-full bg-[var(--color-primary)]" />}
                  </div>
                  {r}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Error */}
        {error && (
          <div className="mt-3 rounded bg-[var(--color-error-bg)] px-3 py-2 text-xs text-[var(--color-error)]">{error}</div>
        )}

        {/* Action buttons */}
        <div className="mt-6 flex justify-center gap-4">
          <button
            onClick={onClose}
            className="border border-[var(--color-primary)] px-6 py-2.5 text-sm font-bold text-[var(--color-primary)] hover:bg-blue-50 transition-colors"
            style={{ borderRadius: '10px' }}
          >
            Keep the booking
          </button>
          <button
            onClick={handleCancel}
            disabled={loading}
            className="bg-[var(--color-primary)] px-6 py-2.5 text-sm font-bold text-white hover:bg-[var(--color-primary-hover)] disabled:opacity-50 transition-colors"
            style={{ borderRadius: '10px' }}
          >
            {loading ? 'Cancelling...' : 'Cancel the booking'}
          </button>
        </div>
    </ModalOverlay>
  )
}

CancelModal.propTypes = {
  booking: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    customerName: PropTypes.string,
    tourName: PropTypes.string,
    tourDestination: PropTypes.string,
    adults: PropTypes.number,
    children: PropTypes.number,
    duration: PropTypes.string,
    startDate: PropTypes.string,
    mealPlan: PropTypes.string,
  }).isRequired,
  onClose: PropTypes.func.isRequired,
  onDone: PropTypes.func.isRequired,
}