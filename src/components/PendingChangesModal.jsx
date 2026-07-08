import { useState } from 'react'
import PropTypes from 'prop-types'
import { acceptPendingChanges, declinePendingChanges } from '../api/bookings.js'

function fmtDate(iso) {
  if (!iso) return ''
  try {
    return new Date(iso + 'T00:00:00').toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    })
  } catch {
    return iso
  }
}

function guestLabel(adults, children, personalDetails) {
  const names = (personalDetails || []).map((p) => `${p.firstName} ${p.lastName}`).join(', ')
  const adultSuffix = adults !== 1 ? 's' : ''
  const adultStr = `${adults} adult${adultSuffix}`
  const childSuffix = children !== 1 ? 'ren' : ''
  const childStr = children > 0 ? `, ${children} child${childSuffix}` : ''
  return names ? `${adultStr} (${names})${childStr}` : `${adultStr}${childStr}`
}

function normalizeNames(personalDetails) {
  return (personalDetails || [])
    .map((p) => `${p?.firstName || ''} ${p?.lastName || ''}`.trim())
    .filter(Boolean)
}

function sameNames(left, right) {
  if (left.length !== right.length) return false
  return left.every((name, index) => name === right[index])
}

export default function PendingChangesModal({ booking, onClose, onAccepted, onDeclined }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const pc = booking.pendingChanges
  if (!pc) return null

  // Build list of changes to display
  const changes = []
  const currentNames = normalizeNames(booking.personalDetails)
  const pendingNames = normalizeNames(pc.personalDetails)

  // Tourists changed?
  const oldAdults = booking.rawAdults || 1
  const oldChildren = booking.rawChildren || 0
  const newAdults = pc.adults || 1
  const newChildren = pc.children || 0
  if (oldAdults !== newAdults || oldChildren !== newChildren || !sameNames(currentNames, pendingNames)) {
    changes.push({
      label: 'Travelers',
      from: guestLabel(oldAdults, oldChildren, booking.personalDetails),
      to: guestLabel(newAdults, newChildren, pc.personalDetails),
    })
  }

  // Meal plan changed?
  if (pc.mealPlan && pc.mealPlan !== (booking.rawMealPlan || '')) {
    changes.push({
      label: 'Meal plan',
      from: booking.rawMealPlan || '—',
      to: pc.mealPlan,
    })
  }

  // Duration changed?
  if (pc.duration && pc.duration !== (booking.rawDuration || '')) {
    changes.push({
      label: 'Duration',
      from: booking.rawDuration || '—',
      to: pc.duration,
    })
  }

  // Start date changed?
  const currentDateISO = booking.rawDate || ''
  const pendingDateISO = pc.startDate || ''
  if (pendingDateISO && pendingDateISO !== currentDateISO) {
    changes.push({
      label: 'Start date',
      from: fmtDate(currentDateISO) || '—',
      to: fmtDate(pendingDateISO),
    })
  }

  const currentPrice = booking.tourDetails?.totalPrice || booking.totalPrice || '—'
  const pendingPrice = pc.totalPrice || currentPrice
  if (pendingPrice !== currentPrice) {
    changes.push({
      label: 'Total price',
      from: currentPrice,
      to: pendingPrice,
    })
  }

  const currentFreeCancellation = booking.freeCancellationDate || '—'
  const pendingFreeCancellation = pc.freeCancellationDate ? fmtDate(pc.freeCancellationDate) : '—'
  if (pendingFreeCancellation !== currentFreeCancellation) {
    changes.push({
      label: 'Free cancellation until',
      from: currentFreeCancellation,
      to: pendingFreeCancellation,
    })
  }

  const tourName = booking.name || booking.tourName || ''
  const startDate = fmtDate(currentDateISO) || ''

  const handleAccept = async () => {
    setLoading(true)
    setError(null)
    try {
      await acceptPendingChanges(booking.id)
      onAccepted(booking.id)
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to accept changes.')
      setLoading(false)
    }
  }

  const handleDecline = async () => {
    setLoading(true)
    setError(null)
    try {
      await declinePendingChanges(booking.id)
      onDeclined(booking.id)
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to decline changes.')
      setLoading(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-[500px] rounded-xl bg-white px-8 pb-8 pt-7 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="mb-5 flex items-start justify-between">
          <h2 className="text-[22px] font-bold text-[#0B3551]">
            Confirm tour booking changes
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="ml-4 mt-0.5 shrink-0 text-[#0B3551] transition hover:opacity-70 disabled:opacity-40"
            aria-label="Close"
          >
            <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Intro line */}
        <p className="mb-5 text-[14px] leading-6 text-[#0B3551]">
          Your booking for <strong>{tourName}</strong>
          {startDate ? ` on ${startDate}` : ''} has been updated by the travel agent.
        </p>

        {/* Changes list */}
        {changes.length > 0 && (
          <div className="mb-5 rounded-lg bg-[#f8fbfd] px-4 py-4">
            <p className="mb-2 text-[14px] font-bold text-[#0B3551]">Changes:</p>
            <ul className="list-disc space-y-1.5 pl-5">
              {changes.map((ch) => (
                <li key={ch.label} className="text-[14px] text-[#0B3551]">
                  <span className="font-semibold">{ch.label}:</span> {ch.from}{' '}
                  <span className="inline-block">→</span> {ch.to}.
                </li>
              ))}
            </ul>
          </div>
        )}

        <p className="mb-7 text-[13px] text-[#0B3551]">
          {pc.changedByAgent ? <>Updated by <strong>{pc.changedByAgent}</strong>.<br /></> : null}
          All other details of this booking remain the same.
          <br />
          Please review the changes and confirm your updated booking, or contact us if you need further assistance.
        </p>

        {error && (
          <p className="mb-4 rounded-lg bg-red-50 px-4 py-2 text-sm text-red-600">{error}</p>
        )}

        {/* Buttons */}
        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={handleDecline}
            disabled={loading}
            className="rounded-lg border-2 border-[#0088B8] bg-white px-5 py-2.5 text-[14px] font-semibold text-[#0088B8] transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Decline changes
          </button>
          <button
            type="button"
            onClick={handleAccept}
            disabled={loading}
            className="rounded-lg bg-[#0088B8] px-5 py-2.5 text-[14px] font-semibold text-white transition hover:bg-[#0076A0] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'Processing…' : 'Confirm changes'}
          </button>
        </div>
      </div>
    </div>
  )
}

PendingChangesModal.propTypes = {
  booking: PropTypes.object.isRequired,
  onClose: PropTypes.func.isRequired,
  onAccepted: PropTypes.func,
  onDeclined: PropTypes.func,
}

