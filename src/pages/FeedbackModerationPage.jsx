import { useEffect, useState } from 'react'
import { useAuth } from '../auth/AuthContext.jsx'
import Navbar from '../components/Navbar.jsx'
import { fetchAdminFeedbacks, toggleFeedbackVisibility } from '../api/adminFeedbacks.js'

const RATING_OPTIONS = [
  { value: '', label: 'All ratings' },
  { value: '1', label: '1 Star' },
  { value: '2', label: '2 Stars' },
  { value: '3', label: '3 Stars' },
  { value: '4', label: '4 Stars' },
  { value: '5', label: '5 Stars' },
]

const TOUR_TYPE_OPTIONS = [
  { value: '', label: 'All categories' },
  { value: 'RESORT', label: 'Resort' },
  { value: 'CRUISE', label: 'Cruise' },
  { value: 'HIKE', label: 'Hike' },
]

export default function FeedbackModerationPage() {
  const { user } = useAuth()
  const [feedbacks, setFeedbacks] = useState([])
  const [loading, setLoading] = useState(true)
  const [ratingFilter, setRatingFilter] = useState('')
  const [tourTypeFilter, setTourTypeFilter] = useState('')
  const [flaggedOnly, setFlaggedOnly] = useState(false)

  const loadFeedbacks = async () => {
    setLoading(true)
    try {
      const data = await fetchAdminFeedbacks({
        rating: ratingFilter || undefined,
        tourType: tourTypeFilter || undefined,
        flaggedOnly,
      })
      setFeedbacks(data.feedbacks || [])
    } catch (e) {
      console.error('Failed to load feedbacks', e)
      setFeedbacks([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadFeedbacks()
  }, [ratingFilter, tourTypeFilter, flaggedOnly])

  const handleToggleVisibility = async (id, currentVisible) => {
    try {
      await toggleFeedbackVisibility(id, !currentVisible)
      setFeedbacks((prev) =>
        prev.map((f) => (f.id === id ? { ...f, visible: !currentVisible } : f))
      )
    } catch (e) {
      console.error('Failed to toggle visibility', e)
    }
  }

  const renderStars = (rate) => {
    return '★'.repeat(rate) + '☆'.repeat(5 - rate)
  }

  return (
    <div className="min-h-dvh bg-[var(--color-page-bg)]">
      <Navbar user={user} activePage="feedback-moderation" />

      <main className="mx-auto max-w-[1400px] px-6 pb-12 pt-8">
        <h1 className="text-2xl font-bold text-[var(--color-primary)] mb-6">Feedback Moderation</h1>

        {/* Filters */}
        <div className="flex flex-wrap gap-4 mb-6 items-center">
          <div className="relative">
            <select
              value={ratingFilter}
              onChange={(e) => setRatingFilter(e.target.value)}
              className="h-11 appearance-none rounded-full border border-[var(--color-border)] bg-white pl-5 pr-10 text-sm text-[var(--color-text)] shadow-sm focus:border-[var(--color-primary)] focus:outline-none"
            >
              {RATING_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
            <svg className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--color-muted)]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
          </div>

          <div className="relative">
            <select
              value={tourTypeFilter}
              onChange={(e) => setTourTypeFilter(e.target.value)}
              className="h-11 appearance-none rounded-full border border-[var(--color-border)] bg-white pl-5 pr-10 text-sm text-[var(--color-text)] shadow-sm focus:border-[var(--color-primary)] focus:outline-none"
            >
              {TOUR_TYPE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
            <svg className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--color-muted)]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
          </div>

          <label className="flex h-11 items-center gap-2.5 rounded-full border border-[var(--color-border)] bg-white px-5 text-sm text-[var(--color-text)] shadow-sm cursor-pointer hover:border-[var(--color-primary)] transition-colors">
            <input
              type="checkbox"
              checked={flaggedOnly}
              onChange={(e) => setFlaggedOnly(e.target.checked)}
              className="h-4 w-4 rounded border-gray-300 text-[var(--color-primary)] focus:ring-[var(--color-primary)]"
            />
            Flagged only
          </label>
        </div>

        {/* Table */}
        {loading && (
          <div className="py-20 text-center text-[var(--color-muted)]">Loading feedbacks...</div>
        )}
        {!loading && feedbacks.length === 0 && (
          <div className="py-20 text-center text-[var(--color-muted)]">No feedbacks found.</div>
        )}
        {!loading && feedbacks.length > 0 && (
          <div className="overflow-x-auto rounded-lg border border-[var(--color-border)] bg-white shadow-sm">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[var(--color-border)] bg-gray-50 text-left">
                  <th className="px-4 py-3 font-semibold text-[var(--color-text)]">Customer</th>
                  <th className="px-4 py-3 font-semibold text-[var(--color-text)]">Tour</th>
                  <th className="px-4 py-3 font-semibold text-[var(--color-text)]">Rating</th>
                  <th className="px-4 py-3 font-semibold text-[var(--color-text)] max-w-[300px]">Comment</th>
                  <th className="px-4 py-3 font-semibold text-[var(--color-text)]">Date</th>
                  <th className="px-4 py-3 font-semibold text-[var(--color-text)]">Status</th>
                  <th className="px-4 py-3 font-semibold text-[var(--color-text)]">Actions</th>
                </tr>
              </thead>
              <tbody>
                {feedbacks.map((fb) => (
                  <tr
                    key={fb.id}
                    className={`border-b border-[var(--color-border)] ${fb.flagged ? 'bg-red-50' : ''}`}
                  >
                    <td className="px-4 py-3 whitespace-nowrap">{fb.authorName}</td>
                    <td className="px-4 py-3 whitespace-nowrap">{fb.tourName}</td>
                    <td className="px-4 py-3 text-amber-500 whitespace-nowrap">{renderStars(fb.rate)}</td>
                    <td className="px-4 py-3 max-w-[300px] truncate" title={fb.reviewContent}>
                      {fb.reviewContent || (<span className="text-[var(--color-muted)] italic">No comment</span>)}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-[var(--color-muted)]">{fb.createdAt}</td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${
                        fb.visible
                          ? 'bg-green-100 text-green-700'
                          : 'bg-gray-100 text-gray-600'
                      }`}>
                        {fb.visible ? 'Published' : 'Hidden'}
                      </span>
                      {fb.flagged && (
                        <span className="ml-1 inline-flex items-center rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700">
                          ⚠ Flagged
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <button
                        onClick={() => handleToggleVisibility(fb.id, fb.visible)}
                        className={`rounded px-3 py-1.5 text-xs font-semibold transition-colors ${
                          fb.visible
                            ? 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                            : 'bg-[var(--color-primary)] text-white hover:opacity-90'
                        }`}
                      >
                        {fb.visible ? 'Hide' : 'Publish'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  )
}
