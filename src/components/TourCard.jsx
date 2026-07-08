import { useNavigate } from 'react-router-dom'
import PropTypes from 'prop-types'

export default function TourCard({ tour, localImage, onBook, hideBookButton }) {
  const navigate = useNavigate()
  const formatDate = (dateStr) => {
    if (!dateStr) return ''
    const d = new Date(dateStr)
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }

  const durationsText = tour.durations ? tour.durations.join(', ') : ''
  const mealText = tour.mealPlans ? tour.mealPlans.join(', ') : ''
  const hasFreeCancellation = tour.freeCancellation && new Date(tour.freeCancellation) > new Date()
  const cancellationExpired = tour.freeCancellation && new Date(tour.freeCancellation) <= new Date()

  return (
    <div className="flex h-[340px] rounded-xl bg-white shadow-[var(--shadow-md)] overflow-hidden">
      {/* Image — padded inset with rounded corners */}
      <div className="relative w-[200px] shrink-0 2xl:w-[240px] p-4 bg-white">
        <img
          src={localImage || tour.imageUrl}
          alt={tour.name}
          className="block h-full w-full object-cover rounded-lg"
        />
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col justify-between py-4 pr-5 pl-2">
        <div>
          {/* Header */}
          <div className="flex items-start justify-between mb-1">
            <h3 className="text-[15px] font-bold text-[var(--color-text)]">{tour.name}</h3>
            <div className="flex items-center gap-1 shrink-0 ml-2">
              <span className="text-xs font-bold text-[var(--color-primary)]">★ {tour.rating?.toFixed(1)}</span>
              <span className="text-xs text-[var(--color-muted)]">{tour.reviews} reviews</span>
            </div>
          </div>

          {/* Destination */}
          <div className="flex items-center gap-1.5 text-[14px] text-[var(--color-muted)] mb-2">
            {/* Location pin icon */}
            <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
            {tour.destination}
          </div>

          {/* Details */}
          <div className="space-y-1.5 text-[14px] text-[var(--color-text)]">
            <div className="flex items-center gap-1.5">
              {/* Calendar icon */}
              <svg className="h-4 w-4 text-[var(--color-muted)] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
              {formatDate(tour.startDate)} ({durationsText})
            </div>
            <div className="flex items-center gap-1.5">
              {/* Utensils / meal icon */}
              <svg className="h-4 w-4 text-[var(--color-muted)] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 8h1a4 4 0 010 8h-1" />
                <path d="M2 8h16v9a4 4 0 01-4 4H6a4 4 0 01-4-4V8z" />
                <line x1="6" y1="1" x2="6" y2="4" />
                <line x1="10" y1="1" x2="10" y2="4" />
                <line x1="14" y1="1" x2="14" y2="4" />
              </svg>
              {mealText}
            </div>
            <div className="flex items-center gap-1.5">
              {/* Dollar sign icon */}
              <svg className="h-4 w-4 text-[var(--color-muted)] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                <line x1="12" y1="1" x2="12" y2="23" />
                <path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6" />
              </svg>
              {(() => {
                const m = tour.price?.match(/^(From\s+)(\$[\d,]+)(.*)/)
                return m
                  ? <>{m[1]}<span className="font-bold">{m[2]}</span>{m[3]}</>
                  : tour.price
              })()}
            </div>
          </div>

          {/* Free cancellation */}
          {hasFreeCancellation && (
            <div className="mt-2 flex items-center gap-1.5 text-xs text-[var(--color-success)]">
              <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 11.08V12a10 10 0 11-5.93-9.14" />
                <polyline points="22 4 12 14.01 9 11.01" />
              </svg>
              Free cancellation until {formatDate(tour.freeCancellation)}
            </div>
          )}
          {cancellationExpired && (
            <div className="mt-2 flex items-center gap-1.5 text-xs text-[var(--color-error)]">
              <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <line x1="15" y1="9" x2="9" y2="15" />
                <line x1="9" y1="9" x2="15" y2="15" />
              </svg>
              Free cancellation is no longer available
            </div>
          )}
        </div>

        {/* Buttons — aligned to right */}
        <div className="mt-3 flex justify-end gap-2">
          <button
            onClick={() => navigate(`/tours/${tour.id}`)}
            className="rounded-[4px] border border-[var(--color-primary)] px-4 py-2 text-xs font-semibold text-[var(--color-primary)] hover:bg-blue-50 transition-colors"
          >
            See details
          </button>
          {!hideBookButton && (
            <button
              onClick={() => onBook?.(tour)}
              className="rounded-[4px] bg-[var(--color-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--color-primary-hover)] transition-colors">
              Book the tour
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

TourCard.propTypes = {
  tour: PropTypes.object.isRequired,
  localImage: PropTypes.string,
  onBook: PropTypes.func,
  hideBookButton: PropTypes.bool,
}
