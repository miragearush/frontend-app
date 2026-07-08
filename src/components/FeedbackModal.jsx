import { useState, useEffect, useCallback } from 'react'
import PropTypes from 'prop-types'
import { createReview, getReview, updateReview } from '../api/reviews.js'

const MAX_COMMENT = 500

function StarRating({ value, onChange, disabled }) {
  const [hovered, setHovered] = useState(0)

  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= (hovered || value)
        return (
          <button
            key={star}
            type="button"
            disabled={disabled}
            onClick={() => !disabled && onChange(star)}
            onMouseEnter={() => !disabled && setHovered(star)}
            onMouseLeave={() => !disabled && setHovered(0)}
            className="p-0.5 transition-transform active:scale-90 disabled:cursor-default"
            aria-label={`Rate ${star} star${star !== 1 ? 's' : ''}`}
          >
            <svg
              className="h-8 w-8 transition-colors"
              viewBox="0 0 24 24"
              fill={filled ? 'var(--color-primary)' : 'none'}
              stroke={filled ? 'var(--color-primary)' : '#b0b8c4'}
              strokeWidth={1.5}
            >
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
            </svg>
          </button>
        )
      })}
      <span className="ml-2 text-sm text-[var(--color-muted)]">{value}/5 stars</span>
    </div>
  )
}

StarRating.propTypes = {
  value: PropTypes.number.isRequired,
  onChange: PropTypes.func.isRequired,
  disabled: PropTypes.bool,
}

export default function FeedbackModal({ booking, onClose, onSuccess }) {
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const [isUpdate, setIsUpdate] = useState(false)
  const [errors, setErrors] = useState({})

  // Fetch existing review on mount
  useEffect(() => {
    let cancelled = false
    setFetching(true)
    getReview(booking.tourId)
      .then((data) => {
        if (cancelled) return
        if (data?.rate) {
          setRating(data.rate)
          setComment(data.reviewContent || '')
          setIsUpdate(true)
        }
      })
      .catch(() => {
        // No existing review — create flow
      })
      .finally(() => {
        if (!cancelled) setFetching(false)
      })
    return () => { cancelled = true }
  }, [booking.tourId])

  const validate = useCallback(() => {
    const errs = {}
    if (!rating) {
      errs.rating = 'Star rating is required.'
    }
    if (rating >= 1 && rating <= 3 && !comment.trim()) {
      errs.comment = 'A comment is required for ratings of 1–3 stars.'
    }
    return errs
  }, [rating, comment])

  const handleSubmit = async () => {
    const errs = validate()
    if (Object.keys(errs).length) {
      setErrors(errs)
      return
    }

    setLoading(true)
    setErrors({})
    try {
      const payload = { rating, comment: comment.trim() }
      if (isUpdate) {
        await updateReview(booking.tourId, payload)
      } else {
        await createReview(booking.tourId, payload)
      }
      onSuccess(booking.id)
    } catch (err) {
      const msg = err?.response?.data?.message || 'Failed to submit feedback. Please try again.'
      setErrors({ submit: msg })
    } finally {
      setLoading(false)
    }
  }

  // Close on backdrop click
  const handleBackdrop = (e) => {
    if (e.target === e.currentTarget) onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
      onClick={handleBackdrop}
    >
      <div className="relative w-full max-w-lg rounded-xl bg-white shadow-2xl mx-4">
        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-6 pb-4">
          <h2 className="text-[18px] font-bold text-[var(--color-text)]">Feedback</h2>
          <button
            onClick={onClose}
            disabled={loading}
            className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--color-muted)] hover:bg-gray-100 transition-colors disabled:opacity-50"
            aria-label="Close"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <div className="px-6 pb-6">
          {fetching ? (
            <div className="py-10 text-center text-sm text-[var(--color-muted)]">Loading…</div>
          ) : (
            <>
              {/* Star Rating */}
              <div className="mb-5">
                <p className="mb-2 text-sm font-semibold text-[var(--color-text)]">
                  Please rate your experience<span className="text-red-500">*</span>
                </p>
                <StarRating value={rating} onChange={(v) => { setRating(v); setErrors(e => ({ ...e, rating: undefined })) }} disabled={loading} />
                {errors.rating && (
                  <p className="mt-1.5 text-xs text-red-500">{errors.rating}</p>
                )}
              </div>

              {/* Comment */}
              <div className="mb-5">
                <p className="mb-2 text-sm font-semibold text-[var(--color-text)]">
                  Comment{rating >= 1 && rating <= 3 ? <span className="text-red-500">*</span> : null}
                </p>
                <div className="relative">
                  <textarea
                    value={comment}
                    onChange={(e) => {
                      if (e.target.value.length <= MAX_COMMENT) {
                        setComment(e.target.value)
                        setErrors(er => ({ ...er, comment: undefined }))
                      }
                    }}
                    disabled={loading}
                    placeholder="Add your comments"
                    rows={4}
                    className="w-full resize-none rounded-lg border border-[var(--color-border)] px-3 py-2.5 text-sm text-[var(--color-text)] placeholder:text-[var(--color-muted)] focus:border-[var(--color-primary)] focus:outline-none focus:ring-1 focus:ring-[var(--color-primary)] disabled:bg-gray-50 transition-colors"
                  />
                  <span className="absolute bottom-2 right-3 text-xs text-[var(--color-muted)] select-none">
                    {comment.length}/{MAX_COMMENT}
                  </span>
                </div>
                {errors.comment && (
                  <p className="mt-1.5 text-xs text-red-500">{errors.comment}</p>
                )}
              </div>

              {/* Submit error */}
              {errors.submit && (
                <div className="mb-4 rounded-lg bg-red-50 px-4 py-2.5 text-sm text-red-600">
                  {errors.submit}
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-3 justify-end">
                <button
                  onClick={onClose}
                  disabled={loading}
                  className="rounded-[10px] border-2 border-[var(--color-primary)] px-6 py-2.5 text-[13px] font-bold text-[var(--color-primary)] hover:bg-blue-50 hover:shadow-sm active:scale-[0.97] transition-all disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={loading || !rating}
                  className="rounded-[10px] bg-[var(--color-primary)] px-6 py-2.5 text-[13px] font-bold text-white hover:bg-[var(--color-primary-hover)] hover:shadow-md active:scale-[0.97] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Submitting…' : 'Submit'}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

FeedbackModal.propTypes = {
  booking: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    tourId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    tourName: PropTypes.string,
  }).isRequired,
  onClose: PropTypes.func.isRequired,
  onSuccess: PropTypes.func,
}