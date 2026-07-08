import { useEffect, useState, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.jsx'
import { fetchTourById, fetchTourReviews } from '../api/tours.js'
import Navbar from '../components/Navbar.jsx'
import LoginPromptModal from '../components/LoginPromptModal.jsx'
import BookingFormModal from '../components/BookingFormModal.jsx'
import BookingConfirmModal from '../components/BookingConfirmModal.jsx'

import img1 from '../assets/description_page_image1.jpg'
import img2 from '../assets/description_page_image2.jpg'
import img3 from '../assets/description_page_image3.jpg'
import img4 from '../assets/description_page_image4.jpg'
import img5 from '../assets/description_page_image5.jpg'
import img6 from '../assets/description_page_image6.jpg'
import img7 from '../assets/description_page_image7.jpg'

import reviewImg1 from '../assets/customer-review-img1.png'
import reviewImg2 from '../assets/customer-review-img2.png'
import reviewImg3 from '../assets/customer-review-img3.png'
import reviewImg4 from '../assets/customer-review-img4.png'

const LOCAL_IMAGES = [img1, img2, img3, img4, img5, img6, img7]
const REVIEW_AVATARS = [reviewImg1, reviewImg2, reviewImg3, reviewImg4]

import PropTypes from 'prop-types'

function StarRating({ rating }) {
  const stars = []
  for (let i = 1; i <= 5; i++) {
    stars.push(
      <svg key={i} className="h-[14px] w-[14px]" viewBox="0 0 20 20" fill={i <= Math.round(rating) ? '#1e7fa8' : '#d1d5db'}>
        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
      </svg>
    )
  }
  return <div className="flex items-center gap-[1px]">{stars}</div>
}

StarRating.propTypes = {
  rating: PropTypes.number
}

function formatDate(dateStr) {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

function formatShortDate(dateStr) {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export default function TourDetailsPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()

  const [tour, setTour] = useState(null)
  const [loading, setLoading] = useState(true)
  const [selectedDate, setSelectedDate] = useState('')
  const [selectedDuration, setSelectedDuration] = useState('')
  const [selectedMeal, setSelectedMeal] = useState('')
  const [adults, setAdults] = useState(1)
  const [children, setChildren] = useState(0)

  // Booking modal state
  const [showLoginPrompt, setShowLoginPrompt] = useState(false)
  const [showBookingForm, setShowBookingForm] = useState(false)
  const [confirmData, setConfirmData] = useState(null)

  // Dropdown open states
  const [dateOpen, setDateOpen] = useState(false)
  const [guestOpen, setGuestOpen] = useState(false)
  const [mealOpen, setMealOpen] = useState(false)
  const dateRef = useRef(null)
  const guestRef = useRef(null)
  const mealRef = useRef(null)

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClick = (e) => {
      if (dateRef.current && !dateRef.current.contains(e.target)) setDateOpen(false)
      if (guestRef.current && !guestRef.current.contains(e.target)) setGuestOpen(false)
      if (mealRef.current && !mealRef.current.contains(e.target)) setMealOpen(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  // Reviews
  const [reviews, setReviews] = useState([])
  const [reviewPage, setReviewPage] = useState(1)
  const [reviewTotalPages, setReviewTotalPages] = useState(1)
  const [reviewSortBy, setReviewSortBy] = useState('RATING_DESC')
  const [reviewsLoading, setReviewsLoading] = useState(false)

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        const data = await fetchTourById(id)
        setTour(data)
        if (data.startDates?.length) setSelectedDate(data.startDates[0])
        if (data.durations?.length) setSelectedDuration(data.durations[0])
        if (data.mealPlans?.length) setSelectedMeal(data.mealPlans[0])
      } catch (e) {
        console.error('Failed to fetch tour', e)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id])

  useEffect(() => {
    const loadReviews = async () => {
      setReviewsLoading(true)
      try {
        const data = await fetchTourReviews(id, { page: reviewPage, pageSize: 4, sortBy: reviewSortBy })
        setReviews(data.reviews || [])
        setReviewTotalPages(data.totalPages || 1)
      } catch (e) {
        console.error('Failed to fetch reviews', e)
      } finally {
        setReviewsLoading(false)
      }
    }
    loadReviews()
  }, [id, reviewPage, reviewSortBy])

  if (loading) {
    return (
      <div className="min-h-dvh bg-[var(--color-page-bg)]">
        <Navbar user={user} />
        <div className="py-20 text-center text-[var(--color-muted)]">Loading tour details...</div>
      </div>
    )
  }

  if (!tour) {
    return (
      <div className="min-h-dvh bg-[var(--color-page-bg)]">
        <Navbar user={user} />
        <div className="py-20 text-center text-[var(--color-muted)]">Tour not found.</div>
      </div>
    )
  }

  const images = LOCAL_IMAGES

  // Compute total price based on selected duration, adults, children, and meal supplement
  const computePrice = () => {
    if (!tour.price) return null
    const durKey = selectedDuration || tour.durations?.[0] || ''
    let baseStr = tour.price[durKey] || Object.values(tour.price)[0]
    if (!baseStr) return null
    const base = parseInt(String(baseStr).replace(/\D/g, ''), 10)
    if (isNaN(base)) return baseStr
    let total = base * adults

    // Add meal supplement per day for all guests
    if (tour.mealSupplementsPerDay && selectedMeal && durKey) {
      // Extract meal key from plan string e.g. "Half-board (HB)" -> "HB"
      const mealMatch = selectedMeal.match(/\(([^)]+)\)/)
      const mealKey = mealMatch ? mealMatch[1].trim() : selectedMeal.trim().toUpperCase()
      const suppStr = tour.mealSupplementsPerDay[mealKey]
      if (suppStr) {
        const suppPerDay = parseInt(String(suppStr).replace(/\D/g, ''), 10) || 0
        const days = parseInt(durKey) || 0
        total += suppPerDay * days * (adults + children)
      }
    }

    return `$${total}`
  }
  const priceValue = computePrice()

  return (
    <div className="min-h-dvh bg-[var(--color-page-bg)]">
      <Navbar user={user} />

      <main className="mx-auto max-w-[1100px] px-6 pb-16">
        {/* Breadcrumb */}
        <nav className="mt-5 mb-6 flex items-center gap-2 text-[14px]">
          <button
            onClick={() => navigate('/')}
            className="text-[var(--color-muted)] hover:underline"
          >
            Main page
          </button>
          <span className="text-[var(--color-muted)]">&gt;</span>
          <span className="font-bold text-[var(--color-text)]">{tour.name}</span>
        </nav>

        {/* Title Row */}
        <div className="mb-5 flex items-start justify-between">
          <div>
            <h1 className="text-[32px] font-bold leading-tight text-[var(--color-text)]">{tour.name}</h1>
            <div className="mt-1.5 flex items-center gap-1.5 text-[14px] text-[var(--color-muted)]">
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              {tour.destination}
            </div>
          </div>
          {/* Rating on the right */}
          <div className="flex items-center gap-1.5 mt-1">
            <svg className="h-6 w-6 text-[var(--color-text)]" viewBox="0 0 20 20" fill="currentColor">
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
            <span className="text-[32px] font-bold text-[var(--color-text)]">{tour.rating?.toFixed(2)}</span>
          </div>
        </div>

        {/* Image Gallery — mosaic grid inside white card with light blue border */}
        <div className="mb-8 rounded-2xl bg-white p-4 shadow-[var(--shadow-card)] border border-[#c5dce8]">
          <div className="grid grid-cols-[1.4fr_2fr_1.4fr_1fr] grid-rows-[170px_170px] gap-2">
            {/* Col 1, Row 1 */}
            <div className="overflow-hidden rounded-xl">
              <img src={images[0]} alt="Tour 1" className="h-full w-full object-cover" />
            </div>
            {/* Col 2, Row 1+2 (spans both rows) */}
            <div className="overflow-hidden rounded-xl row-span-2">
              <img src={images[1]} alt="Tour 2" className="h-full w-full object-cover" />
            </div>
            {/* Col 3, Row 1 — split into 2 smaller images side by side */}
            <div className="grid grid-cols-2 gap-2">
              <div className="overflow-hidden rounded-xl">
                <img src={images[2]} alt="Tour 3" className="h-full w-full object-cover" />
              </div>
              <div className="overflow-hidden rounded-xl">
                <img src={images[3]} alt="Tour 4" className="h-full w-full object-cover" />
              </div>
            </div>
            {/* Col 4, Row 1+2 (spans both rows) */}
            <div className="overflow-hidden rounded-xl row-span-2">
              <img src={images[4]} alt="Tour 5" className="h-full w-full object-cover" />
            </div>
            {/* Col 1, Row 2 */}
            <div className="overflow-hidden rounded-xl">
              <img src={images[5]} alt="Tour 6" className="h-full w-full object-cover" />
            </div>
            {/* Col 3, Row 2 — single image full width */}
            <div className="overflow-hidden rounded-xl">
              <img src={images[6]} alt="Tour 7" className="h-full w-full object-cover" />
            </div>
          </div>
        </div>

        {/* Two-column layout: Left info + Right booking widget */}
        <div className="flex gap-6 items-start">
          {/* Left — Tour Information in one card */}
          <div className="flex-1 min-w-0 rounded-2xl bg-white p-8 shadow-[var(--shadow-card)]">
            {/* Summary text (italic style) */}
            <p className="mb-6 text-[14px] leading-[1.7] text-[var(--color-text)]">{tour.summary}</p>

            {/* About the tour heading */}
            <h2 className="mb-5 text-[22px] font-bold text-[var(--color-text)]">About the tour</h2>

            {/* Free cancellation policy */}
            {tour.freeCancelationDaysBefore > 0 && (
              <div className="mb-4">
                <p className="text-[14px] font-bold text-[var(--color-text)]">Free cancellation policy</p>
                <p className="text-[14px] text-[var(--color-text)]">Free cancellation until January 5</p>
              </div>
            )}

            {/* Duration */}
            {tour.durations && (
              <div className="mb-4">
                <p className="text-[14px] font-bold text-[var(--color-text)]">
                  Duration - {tour.durations.join(', ')}
                </p>
              </div>
            )}

            {/* Accommodation */}
            <div className="mb-4">
              <p className="text-[14px] font-bold text-[var(--color-text)]">Accomodation</p>
              <p className="text-[14px] leading-[1.7] text-[var(--color-text)]">{tour.accomodiation}</p>
            </div>

            {/* Meal plans */}
            {tour.mealPlans && (
              <div className="mb-4">
                <p className="text-[14px] font-bold text-[var(--color-text)]">Meal plans</p>
                <p className="text-[14px] text-[var(--color-text)]">{tour.mealPlans.join(', ')}.</p>
              </div>
            )}

            {/* Custom details (Tourguide, Transfer, Small group, etc.) */}
            {tour.customDetails && Object.entries(tour.customDetails).map(([key, value]) => (
              <div key={key} className="mb-4">
                <p className="text-[14px] font-bold text-[var(--color-text)]">{key}</p>
                <p className="text-[14px] text-[var(--color-text)]">{value}</p>
              </div>
            ))}
          </div>

          {/* Right — Booking Widget (hidden for admin/travel agent) */}
          {user?.role !== 'TRAVEL_AGENT' && user?.role !== 'ADMIN' && (
          <div className="w-[320px] shrink-0">
            <div className="sticky top-20 rounded-lg bg-white p-5 shadow-[var(--shadow-card)]">
              {/* Date dropdown with calendar icon */}
              <div className="relative mb-3" ref={dateRef}>
                <button
                  onClick={() => { setDateOpen(!dateOpen); setGuestOpen(false); setMealOpen(false) }}
                  className="flex w-full items-center gap-3 rounded-[4px] border border-[var(--color-border)] px-4 py-2.5 text-left"
                >
                  <svg className="h-5 w-5 text-[var(--color-muted)] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
                    <rect x="3" y="4" width="18" height="18" rx="2" />
                    <line x1="16" y1="2" x2="16" y2="6" />
                    <line x1="8" y1="2" x2="8" y2="6" />
                    <line x1="3" y1="10" x2="21" y2="10" />
                  </svg>
                  <span className="flex-1 text-[14px] text-[var(--color-text)]">
                    {formatShortDate(selectedDate)}, {selectedDuration || tour.durations?.[0]}
                  </span>
                  <svg className="h-4 w-4 text-[var(--color-muted)]" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                  </svg>
                </button>
                {dateOpen && (
                  <div className="absolute left-0 top-full z-30 mt-1 w-full rounded-lg border border-[var(--color-border)] bg-white p-2 shadow-lg">
                    {tour.startDates?.map((date) => (
                      <button
                        key={date}
                        className={`w-full rounded px-3 py-2 text-left text-[13px] hover:bg-gray-50 ${selectedDate === date ? 'bg-gray-50 font-semibold' : ''}`}
                        onClick={() => { setSelectedDate(date); setDateOpen(false) }}
                      >
                        {formatShortDate(date)}, {selectedDuration || tour.durations?.[0]}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Guests dropdown with person icon */}
              <div className="relative mb-3" ref={guestRef}>
                <button
                  onClick={() => { setGuestOpen(!guestOpen); setDateOpen(false); setMealOpen(false) }}
                  className="flex w-full items-center gap-3 rounded-[4px] border border-[var(--color-border)] px-4 py-2.5 text-left"
                >
                  <svg className="h-5 w-5 text-[var(--color-muted)] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
                    <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                  <span className="flex-1 text-[14px] text-[var(--color-text)]">
                    {adults} adult{adults > 1 ? 's' : ''}{children > 0 ? `, ${children} children` : ''}
                  </span>
                  <svg className="h-4 w-4 text-[var(--color-muted)]" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                  </svg>
                </button>
                {guestOpen && (
                  <div className="absolute left-0 top-full z-30 mt-1 w-full rounded-lg border border-[var(--color-border)] bg-white p-4 shadow-lg">
                    {/* Adults stepper */}
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[14px] font-medium text-[var(--color-text)]">Adults</span>
                      <div className="flex items-center gap-3">
                        <button type="button"
                          onClick={() => setAdults(Math.max(1, adults - 1))}
                          className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--color-border)] text-[var(--color-muted)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] transition-colors"
                        >−</button>
                        <span className="w-4 text-center text-[14px] font-bold text-[var(--color-text)]">{adults}</span>
                        <button type="button"
                          onClick={() => {
                            const totalMax = tour.guestQuantity?.totalMaxVelue || tour.availableSpots || 10
                            const adultsMax = tour.guestQuantity?.adultsMaxValue || totalMax
                            const newAdults = adults + 1
                            if (newAdults <= adultsMax && newAdults + children <= totalMax) setAdults(newAdults)
                          }}
                          className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--color-border)] text-[var(--color-primary)] hover:border-[var(--color-primary)] transition-colors"
                        >+</button>
                      </div>
                    </div>
                    {/* Children stepper */}
                    <div className="flex items-center justify-between">
                      <span className="text-[14px] font-medium text-[var(--color-text)]">Children</span>
                      <div className="flex items-center gap-3">
                        <button type="button"
                          onClick={() => setChildren(Math.max(0, children - 1))}
                          className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--color-border)] text-[var(--color-muted)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] transition-colors"
                        >−</button>
                        <span className="w-4 text-center text-[14px] font-bold text-[var(--color-text)]">{children}</span>
                        <button type="button"
                          onClick={() => {
                            const totalMax = tour.guestQuantity?.totalMaxVelue || tour.availableSpots || 5
                            const childrenMax = tour.guestQuantity?.childrenMaxValue || totalMax
                            const newChildren = children + 1
                            if (newChildren <= childrenMax && adults + newChildren <= totalMax) setChildren(newChildren)
                          }}
                          className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--color-border)] text-[var(--color-primary)] hover:border-[var(--color-primary)] transition-colors"
                        >+</button>
                      </div>
                    </div>
                    {/* Remaining spots indicator */}
                    {tour.availableSpots != null && (
                      <p className="mt-3 text-[12px] text-center text-orange-600 font-medium">
                        {tour.availableSpots - adults - children} spot{(tour.availableSpots - adults - children) !== 1 ? 's' : ''} remaining
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Meal plan dropdown with utensils icon */}
              <div className="relative mb-4" ref={mealRef}>
                <button
                  onClick={() => { setMealOpen(!mealOpen); setDateOpen(false); setGuestOpen(false) }}
                  className="flex w-full items-center gap-3 rounded-[4px] border border-[var(--color-border)] px-4 py-2.5 text-left"
                >
                  <svg className="h-5 w-5 text-[var(--color-muted)] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
                    <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 002-2V2" />
                    <path d="M7 2v20" />
                    <path d="M21 15V2v0a5 5 0 00-5 5v6c0 1.1.9 2 2 2h3zm0 0v7" />
                  </svg>
                  <span className="flex-1 text-[14px] text-[var(--color-text)]">
                    {selectedMeal || 'Select meal'}
                  </span>
                  <svg className="h-4 w-4 text-[var(--color-muted)]" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                  </svg>
                </button>
                {mealOpen && (
                  <div className="absolute left-0 top-full z-30 mt-1 w-full rounded-lg border border-[var(--color-border)] bg-white p-2 shadow-lg">
                    {tour.mealPlans?.map((mp) => (
                      <button
                        key={mp}
                        className={`w-full rounded px-3 py-2 text-left text-[13px] hover:bg-gray-50 ${selectedMeal === mp ? 'bg-gray-50 font-semibold' : ''}`}
                        onClick={() => { setSelectedMeal(mp); setMealOpen(false) }}
                      >
                        {mp}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Total price */}
              <div className="mb-4 text-right">
                <span className="text-[14px] text-[var(--color-muted)]">Total price: </span>
                <span className="text-[18px] font-bold text-[var(--color-text)]">{priceValue}</span>
              </div>

              {/* Book button */}
              <button
                onClick={() => {
                  if (!user) { setShowLoginPrompt(true); return }
                  setShowBookingForm(true)
                }}
                className="w-full rounded-md bg-[var(--color-primary)] py-3.5 text-[15px] font-bold text-white hover:bg-[var(--color-primary-hover)] transition-colors"
              >
                Book the tour
              </button>
            </div>
          </div>
          )}
        </div>

        {/* Customer Reviews Section — full width below */}
        <section className="mt-10">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-[22px] font-bold text-[var(--color-text)]">Customer Reviews</h2>
            <div className="flex items-center gap-2">
              <span className="text-[14px] text-[var(--color-muted)]">Sort by:</span>
              <select
                className="rounded-sm border border-[var(--color-primary)] bg-white px-3 py-1.5 text-[14px] text-[var(--color-primary)] font-medium outline-none cursor-pointer"
                value={reviewSortBy}
                onChange={(e) => { setReviewSortBy(e.target.value); setReviewPage(1) }}
              >
                <option value="RATING_DESC">Top rated first</option>
                <option value="RATING_ASC">Low rated first</option>
                <option value="NEWEST">Newest first</option>
                <option value="OLDEST">Oldest first</option>
              </select>
            </div>
          </div>

          {reviewsLoading && (
            <div className="py-8 text-center text-[var(--color-muted)]">Loading reviews...</div>
          )}
          {!reviewsLoading && reviews.length === 0 && (
            <div className="py-8 text-center text-[var(--color-muted)]">No reviews yet.</div>
          )}
          {!reviewsLoading && reviews.length > 0 && (
            <div className="grid grid-cols-4 gap-4">
              {reviews.map((review, idx) => (
                <div key={review.id || review.createdAt || idx} className="rounded-xl border border-[#c5dce8] bg-white p-5 flex flex-col">
                  {/* Avatar + Name + Stars row */}
                  <div className="flex items-center gap-3 mb-1">
                    <div className="flex h-[44px] w-[44px] items-center justify-center rounded-full bg-[var(--color-primary)] text-white text-[15px] font-bold shrink-0 overflow-hidden">
                      <img src={REVIEW_AVATARS[idx % REVIEW_AVATARS.length]} alt={review.authorName} className="h-full w-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="text-[14px] font-bold text-[var(--color-text)]">{review.authorName}</span>
                        <StarRating rating={review.rate} />
                      </div>
                      <p className="text-[12px] text-[var(--color-muted)]">{formatDate(review.createdAt)}</p>
                    </div>
                  </div>
                  {/* Review text */}
                  <p className="mt-3 text-[13px] leading-[1.6] text-[var(--color-text)]">{review.reviewContent}</p>
                </div>
              ))}
            </div>
          )}

          {/* Review Pagination */}
          {reviewTotalPages > 1 && (
            <div className="mt-6 flex items-center justify-center gap-3">
              {Array.from({ length: reviewTotalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => setReviewPage(p)}
                  className={`text-[14px] font-medium transition-colors ${
                    p === reviewPage
                      ? 'text-[var(--color-text)] underline underline-offset-4'
                      : 'text-[var(--color-muted)] hover:text-[var(--color-text)]'
                  }`}
                >
                  {p}
                </button>
              ))}
              {reviewPage < reviewTotalPages && (
                <button
                  onClick={() => setReviewPage(reviewPage + 1)}
                  className="text-[14px] text-[var(--color-muted)] hover:text-[var(--color-text)]"
                >
                  »
                </button>
              )}
            </div>
          )}
        </section>
      </main>

      {showLoginPrompt && (
        <LoginPromptModal onClose={() => setShowLoginPrompt(false)} />
      )}

      {showBookingForm && tour && (
        <BookingFormModal
          tour={tour}
          initialAdults={adults}
          initialChildren={children}
          initialCombo={`${selectedDate}|||${selectedDuration}`}
          initialMealPlan={selectedMeal}
          onClose={() => setShowBookingForm(false)}
          onSuccess={async (data) => {
            setShowBookingForm(false)
            setConfirmData(data)
            // Re-fetch tour to update availableSpots / guestQuantity
            try {
              const updated = await fetchTourById(id)
              setTour(updated)
            } catch {}
          }}
        />
      )}

      {confirmData && (
        <BookingConfirmModal data={confirmData} onClose={() => setConfirmData(null)} />
      )}
    </div>
  )
}
