import { useState } from 'react'
import PropTypes from 'prop-types'
import { editBooking } from '../api/bookings.js'
import ModalOverlay, { ModalCloseButton } from './ModalOverlay.jsx'

const MEAL_OPTIONS = [
  'Breakfast (BB)',
  'Half-board (HB)',
  'Full-board (FB)',
  'All inclusive (AI)',
]

const DURATION_OPTIONS = ['7 days', '10 days', '12 days']

export default function EditModal({ booking, onClose, onDone }) {
  const [adults, setAdults] = useState(booking.adults)
  const [children, setChildren] = useState(booking.children)
  const [mealPlan, setMealPlan] = useState(booking.mealPlan)
  const [duration, setDuration] = useState(booking.duration)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSave = async () => {
    setLoading(true)
    setError('')
    try {
      await editBooking(booking.id, {
        adults,
        children,
        mealPlan,
        duration,
      })
      onDone()
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to update booking')
    } finally {
      setLoading(false)
    }
  }

  return (
    <ModalOverlay onClose={onClose} maxWidth="480px">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <h2 className="text-lg font-bold text-[var(--color-text)]">Edit Booking</h2>
          <ModalCloseButton onClose={onClose} />
        </div>

        <div className="text-xs text-[var(--color-muted)] mb-5">
          {booking.tourName} — {booking.tourDestination}
        </div>

        {/* Number of adults */}
        <div className="mb-4">
          <label htmlFor="edit-adults" className="block text-sm font-bold text-[var(--color-text)] mb-1.5">Adults</label>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setAdults(Math.max(1, adults - 1))}
              className="flex h-8 w-8 items-center justify-center rounded border border-[var(--color-border)] text-[var(--color-text)] hover:border-[var(--color-primary)]"
            >−</button>
            <span id="edit-adults" className="text-sm font-semibold w-8 text-center">{adults}</span>
            <button
              onClick={() => setAdults(adults + 1)}
              className="flex h-8 w-8 items-center justify-center rounded border border-[var(--color-border)] text-[var(--color-text)] hover:border-[var(--color-primary)]"
            >+</button>
          </div>
        </div>

        {/* Number of children */}
        <div className="mb-4">
          <label htmlFor="edit-children" className="block text-sm font-bold text-[var(--color-text)] mb-1.5">Children</label>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setChildren(Math.max(0, children - 1))}
              className="flex h-8 w-8 items-center justify-center rounded border border-[var(--color-border)] text-[var(--color-text)] hover:border-[var(--color-primary)]"
            >−</button>
            <span id="edit-children" className="text-sm font-semibold w-8 text-center">{children}</span>
            <button
              onClick={() => setChildren(children + 1)}
              className="flex h-8 w-8 items-center justify-center rounded border border-[var(--color-border)] text-[var(--color-text)] hover:border-[var(--color-primary)]"
            >+</button>
          </div>
        </div>

        {/* Meal plan */}
        <div className="mb-4">
          <label htmlFor="edit-meal-plan" className="block text-sm font-bold text-[var(--color-text)] mb-1.5">Meal plan</label>
          <select
            id="edit-meal-plan"
            value={mealPlan}
            onChange={(e) => setMealPlan(e.target.value)}
            className="w-full rounded-lg border border-[var(--color-border)] bg-white px-3 py-2.5 text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-primary)]"
          >
            {MEAL_OPTIONS.map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
        </div>

        {/* Duration */}
        <div className="mb-5">
          <label htmlFor="edit-duration" className="block text-sm font-bold text-[var(--color-text)] mb-1.5">Duration</label>
          <select
            id="edit-duration"
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            className="w-full rounded-lg border border-[var(--color-border)] bg-white px-3 py-2.5 text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-primary)]"
          >
            {DURATION_OPTIONS.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-3 rounded bg-[var(--color-error-bg)] px-3 py-2 text-xs text-[var(--color-error)]">{error}</div>
        )}

        {/* Action buttons */}
        <div className="flex justify-end gap-3">
          <button
            onClick={onClose}
            className="rounded-lg border border-[var(--color-border)] px-5 py-2.5 text-sm font-semibold text-[var(--color-text)] hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={loading}
            className="rounded-lg bg-[var(--color-primary)] px-5 py-2.5 text-sm font-bold text-white hover:bg-[var(--color-primary-hover)] disabled:opacity-50 transition-colors"
          >
            {loading ? 'Saving...' : 'Save changes'}
          </button>
        </div>
    </ModalOverlay>
  )
}

EditModal.propTypes = {
  booking: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    tourName: PropTypes.string,
    tourDestination: PropTypes.string,
    adults: PropTypes.number,
    children: PropTypes.number,
    mealPlan: PropTypes.string,
    duration: PropTypes.string,
  }).isRequired,
  onClose: PropTypes.func.isRequired,
  onDone: PropTypes.func.isRequired,
}