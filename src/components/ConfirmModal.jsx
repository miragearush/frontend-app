import { useState, useEffect } from 'react'
import PropTypes from 'prop-types'
import { confirmBooking, fetchDocuments } from '../api/bookings.js'
import ModalOverlay, { ModalCloseButton } from './ModalOverlay.jsx'

function formatDate(dateStr) {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
}

export default function ConfirmModal({ booking, onClose, onDone }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [docs, setDocs] = useState([])

  useEffect(() => {
    async function loadDocs() {
      try {
        const data = await fetchDocuments(booking.id)
        const allDocs = []
        for (const p of (data.payments || [])) {
          allDocs.push({ id: p.id, name: p.fileName, type: 'PAYMENT', url: p.s3Url, base64: p.base64Content })
        }
        for (const g of (data.guestDocuments || [])) {
          for (const d of (g.documents || [])) {
            allDocs.push({ id: d.id, name: d.fileName, type: 'PASSPORT', url: d.s3Url, base64: d.base64Content })
          }
        }
        setDocs(allDocs)
      } catch { /* ignore */ }
    }
    loadDocs()
  }, [booking.id])

  const childSuffix = booking.children > 1 ? 'ren' : ''
  const childrenLabel = booking.children > 0 ? `, ${booking.children} child${childSuffix}` : ''
  const guests = `${booking.adults} adult${booking.adults > 1 ? 's' : ''}${childrenLabel}`
  const durationDays = booking.duration?.replace(/\D/g, '') || '7'

  const handleConfirm = async () => {
    setLoading(true)
    setError('')
    try {
      await confirmBooking(booking.id)
      setSuccess(true)
      setTimeout(() => {
        onDone()
      }, 1500)
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to confirm booking')
    } finally {
      setLoading(false)
    }
  }

  return (
    <ModalOverlay onClose={onClose}>
        {/* Header */}
        <div className="flex items-start justify-between mb-1">
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-lg font-bold text-[var(--color-text)]">{booking.tourName}</h2>
              <div className="flex items-center gap-1 text-sm text-[var(--color-primary)]">
                <span>★</span>
                <span className="font-bold">{booking.tourRating?.toFixed(1)}</span>
              </div>
            </div>
            <p className="text-xs text-[var(--color-muted)]">{booking.tourDestination}</p>
          </div>
          <ModalCloseButton onClose={onClose} />
        </div>

        {/* Booking details */}
        <h3 className="text-sm font-bold text-[var(--color-text)] mt-4 mb-3">Booking details</h3>
        <div className="space-y-2 text-sm">
          <div className="flex">
            <span className="w-36 font-bold text-[var(--color-text)]">Customer:</span>
            <span className="text-[var(--color-text)]">{booking.customerName} ( {guests})</span>
          </div>
          <div className="flex">
            <span className="w-36 font-bold text-[var(--color-text)]">Contact email:</span>
            <span className="text-[var(--color-text)]">{booking.customerEmail}</span>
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

        {/* Documents */}
        {docs.length > 0 && (
          <>
            <h3 className="text-sm font-bold text-[var(--color-text)] mt-5 mb-3">Documents</h3>
            <div className="space-y-2 text-sm">
              {docs.map((doc) => (
                <div key={doc.id} className="flex">
                  <span className="w-36 font-bold text-[var(--color-text)]">{doc.type === 'PASSPORT' ? 'Passport:' : 'Payment:'}</span>
                  {doc.url ? (
                    <a href={doc.url} target="_blank" rel="noopener noreferrer" className="text-[var(--color-primary)] hover:underline">{doc.name}</a>
                  ) : doc.base64 ? (
                    <a href={`data:application/octet-stream;base64,${doc.base64}`} download={doc.name} className="text-[var(--color-primary)] hover:underline">{doc.name}</a>
                  ) : (
                    <span className="text-[var(--color-text)]">{doc.name}</span>
                  )}
                </div>
              ))}
            </div>
          </>
        )}

        {/* Total price */}
        <div className="flex justify-end mt-4 text-sm">
          <span className="font-bold text-[var(--color-text)]">Total price: </span>
          <span className="font-bold text-[var(--color-text)] ml-2">{booking.totalPrice}</span>
        </div>

        {/* Error */}
        {error && (
          <div className="mt-3 rounded bg-[var(--color-error-bg)] px-3 py-2 text-xs text-[var(--color-error)]">{error}</div>
        )}

        {/* Success */}
        {success && (
          <div className="mt-3 rounded-lg bg-green-50 border border-green-200 px-4 py-3 text-sm text-green-700 font-semibold text-center">
            ✓ Tour has been confirmed successfully!
          </div>
        )}

        {/* Confirm button */}
        {!success && (
          <button
            onClick={handleConfirm}
            disabled={loading}
            className="mt-5 w-full bg-[var(--color-primary)] py-3 text-sm font-bold text-white hover:bg-[var(--color-primary-hover)] disabled:opacity-50 transition-colors"
            style={{ borderRadius: '10px' }}
          >
            {loading ? 'Confirming...' : 'Confirm'}
          </button>
        )}
    </ModalOverlay>
  )
}

ConfirmModal.propTypes = {
  booking: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    customerName: PropTypes.string,
    customerEmail: PropTypes.string,
    tourName: PropTypes.string,
    tourDestination: PropTypes.string,
    tourRating: PropTypes.number,
    adults: PropTypes.number,
    children: PropTypes.number,
    duration: PropTypes.string,
    startDate: PropTypes.string,
    mealPlan: PropTypes.string,
    totalPrice: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  }).isRequired,
  onClose: PropTypes.func.isRequired,
  onDone: PropTypes.func.isRequired,
}