import { useState } from 'react'
import PropTypes from 'prop-types'
import { cancelBooking } from '../api/bookings.js'

function formatDate(iso) {
  if (!iso) return ''
  try {
    const value = iso.includes('T') ? iso : `${iso}T00:00:00`
    return new Date(value).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
  } catch { return iso }
}

export default function CancelConfirmModal({ booking, onClose, onCanceled }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleCancel = async () => {
    setLoading(true)
    setError(null)
    try {
      await cancelBooking(booking.id, 'Customer requested cancellation')
      await onCanceled(booking.id)
    } catch (err) {
      const msg = err?.response?.data?.message || 'Failed to cancel booking.'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  const tourName = booking.name || booking.tourName || ''
  const startDate = booking.rawDate || booking.startDate || ''
  const startDateDisplay = formatDate(startDate) || booking.tourDetails?.date?.replace(/\s*\([^)]*\)/, '') || ''
  const durationDays = booking.rawDuration || booking.duration || booking.tourDetails?.date?.match(/\(([^)]+)\)/)?.[1]?.trim() || ''
  const mealPlan = booking.rawMealPlan || booking.mealPlan || booking.tourDetails?.mealPlan || ''
  const adultsCount = booking.rawAdults || booking.adults || 1
  const childrenCount = booking.rawChildren || booking.children || 0
  const childSuffix = childrenCount !== 1 ? 'ren' : ''
  const childrenLabel = childrenCount > 0 ? `, ${childrenCount} child${childSuffix}` : ''
  const guests = `${adultsCount} adult${adultsCount !== 1 ? 's' : ''}${childrenLabel}`

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4" onClick={onClose}>
      <div className="relative w-full max-w-[665px] rounded-xl bg-white px-7 pb-7 pt-10 shadow-xl" onClick={(e) => e.stopPropagation()}>
        <div className="mb-12 flex items-start justify-between">
          <h2 className="text-[28px] font-bold leading-none text-[#0B3551]">Cancel</h2>
          <button
            type="button"
            onClick={onClose}
            className="-mt-1 text-[#0B3551] transition hover:opacity-70"
            aria-label="Close cancel modal"
          >
            <svg className="h-7 w-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <div className="mb-5 rounded-lg bg-[#FBE6EC] px-5 py-5 text-base leading-7 text-[#D40000]">
          Please note, that the free cancellation period for this booking is over, the
          charges are non-refundable.
        </div>

        <p className="mb-10 text-base leading-8 text-[#0B3551]">
          Are you sure you want to cancel the tour at <strong>{tourName}</strong>, starting
          date <strong>{startDateDisplay}{durationDays ? ` (${durationDays})` : ''}</strong>{mealPlan ? <>, <strong>{mealPlan}</strong></> : null} for <strong>{guests}</strong>?
        </p>

        {error && (
          <p className="mb-5 rounded-lg bg-red-50 px-4 py-2 text-sm text-red-600">{error}</p>
        )}

        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={handleCancel}
            disabled={loading}
            className="rounded-lg border-2 border-[#0088B8] bg-white px-5 py-3 text-base font-bold text-[#0088B8] transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'Cancelling...' : 'Cancel the booking'}
          </button>
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="rounded-lg bg-[#0088B8] px-5 py-3 text-base font-bold text-white transition hover:bg-[#0076A0] disabled:cursor-not-allowed disabled:opacity-60"
          >
            Keep the booking
          </button>
        </div>
      </div>
    </div>
  )
}

CancelConfirmModal.propTypes = {
  booking: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    name: PropTypes.string,
    tourName: PropTypes.string,
    rawDate: PropTypes.string,
    startDate: PropTypes.string,
    rawDuration: PropTypes.string,
    duration: PropTypes.string,
    rawMealPlan: PropTypes.string,
    mealPlan: PropTypes.string,
    rawAdults: PropTypes.number,
    adults: PropTypes.number,
    rawChildren: PropTypes.number,
    children: PropTypes.number,
    tourDetails: PropTypes.object,
  }).isRequired,
  onClose: PropTypes.func.isRequired,
  onCanceled: PropTypes.func.isRequired,
}