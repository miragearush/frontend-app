import { useEffect, useState } from 'react'
import { useAuth } from '../auth/AuthContext.jsx'
import { fetchAvailableTours, fetchTourById } from '../api/tours.js'
import TourCard from '../components/TourCard.jsx'
import Navbar from '../components/Navbar.jsx'
import FilterBar from '../components/FilterBar.jsx'
import LoginPromptModal from '../components/LoginPromptModal.jsx'
import BookingFormModal from '../components/BookingFormModal.jsx'
import BookingConfirmModal from '../components/BookingConfirmModal.jsx'

import tourImage1 from '../assets/tour-image-1.png'
import tourImage2 from '../assets/tour-image-2.png'
import tourImage3 from '../assets/tour-image-3.png'
import tourImage4 from '../assets/tour-image-4.png'
import tourImage5 from '../assets/tour-image-5.png'
import tourImage6 from '../assets/tour-image-6.png'

const LOCAL_TOUR_IMAGES = [tourImage1, tourImage2, tourImage3, tourImage4, tourImage5, tourImage6]

export default function HomePage() {
  const { user } = useAuth()

  const [tours, setTours] = useState([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [sortBy, setSortBy] = useState('RATING_DESC')

  // Filters
  const [destination, setDestination] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [duration, setDuration] = useState('')
  const [adults, setAdults] = useState(1)
  const [children, setChildren] = useState(0)
  const [mealPlan, setMealPlan] = useState([])
  const [tourType, setTourType] = useState([])

  const [searchTrigger, setSearchTrigger] = useState(0)

  // Booking modal state
  const [bookingTour, setBookingTour] = useState(null)
  const [showLoginPrompt, setShowLoginPrompt] = useState(false)
  const [showBookingForm, setShowBookingForm] = useState(false)
  const [confirmData, setConfirmData] = useState(null)

  const handleBookTour = async (tour) => {
    if (!user) { setShowLoginPrompt(true); return }
    try {
      const fullTour = await fetchTourById(tour.id)
      setBookingTour({ ...fullTour, bookingImage: tour.bookingImage || tour.imageUrl })
      setShowBookingForm(true)
    } catch (e) {
      console.error('Failed to fetch tour details', e)
      setBookingTour({ ...tour, bookingImage: tour.bookingImage || tour.imageUrl })
      setShowBookingForm(true)
    }
  }

  useEffect(() => {
    const loadTours = async () => {
      setLoading(true)
      try {
        const params = { page, pageSize: 6, sortBy }
        if (destination && destination !== 'Any destination') params.destination = destination
        if (startDate) params.startDate = startDate
        if (endDate) params.endDate = endDate
        if (duration) params.duration = duration
        if (adults > 1) params.adults = adults
        if (children > 0) params.children = children
        if (mealPlan.length === 1) params.mealPlan = mealPlan[0]
        if (tourType.length === 1) params.tourType = tourType[0]

        const data = await fetchAvailableTours(params)
        setTours(data.tours || [])
        setTotalPages(data.totalPages || 1)
      } catch (e) {
        console.error('Failed to fetch tours', e)
        setTours([])
      } finally {
        setLoading(false)
      }
    }
    loadTours()
  }, [page, sortBy, searchTrigger])

  const handleSearch = () => {
    setPage(1)
    setSearchTrigger(t => t + 1)
  }

  return (
    <div className="min-h-dvh bg-[var(--color-page-bg)]">
      <Navbar user={user} activePage="tours" />

      <main className="mx-auto max-w-[1400px] px-6 pb-12 2xl:max-w-[1600px]">
        <h1 className="mt-8 mb-6 text-center text-[28px] font-bold text-[var(--color-text)]">
          Search for your next tour
        </h1>

        <FilterBar
          destination={destination}
          setDestination={setDestination}
          startDate={startDate}
          setStartDate={setStartDate}
          endDate={endDate}
          setEndDate={setEndDate}
          duration={duration}
          setDuration={setDuration}
          adults={adults}
          setAdults={setAdults}
          children={children}
          setChildren={setChildren}
          mealPlan={mealPlan}
          setMealPlan={setMealPlan}
          tourType={tourType}
          setTourType={setTourType}
          onSearch={handleSearch}
        />

        {/* Sort */}
        <div className="mt-4 mb-4 flex justify-end">
          <label className="flex items-center gap-2 text-sm font-bold text-[var(--color-text)]">
            Sort by:{" "}
            <select
              className="rounded-md border border-[var(--color-primary)] bg-white px-3 py-1.5 text-sm text-[var(--color-primary)] font-bold outline-none"
              value={sortBy}
              onChange={(e) => { setSortBy(e.target.value); setPage(1) }}
            >
              <option value="RATING_DESC">Top rated first</option>
              <option value="RATING_ASC">Low rated first</option>
              <option value="PRICE_ASC">Lowest price first</option>
              <option value="PRICE_DESC">Highest price first</option>
            </select>
          </label>
        </div>

        {/* Tours grid */}
        {loading && (
          <div className="py-20 text-center text-[var(--color-muted)]">Loading tours...</div>
        )}
        {!loading && tours.length === 0 && (
          <div className="py-20 text-center text-[var(--color-muted)]">No tours found matching your criteria.</div>
        )}
        {!loading && tours.length > 0 && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {tours.map((tour, idx) => (
              <TourCard
                key={tour.id}
                tour={{ ...tour, bookingImage: LOCAL_TOUR_IMAGES[idx % LOCAL_TOUR_IMAGES.length] }}
                localImage={LOCAL_TOUR_IMAGES[idx % LOCAL_TOUR_IMAGES.length]}
                onBook={handleBookTour}
                hideBookButton={user?.role === 'TRAVEL_AGENT' || user?.role === 'ADMIN'}
              />
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-8 flex justify-center gap-2">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                onClick={() => setPage(p)}
                className={`h-9 w-9 rounded-full text-sm font-semibold ${
                  p === page
                    ? 'bg-[var(--color-primary)] text-white'
                    : 'border border-[var(--color-border)] bg-white text-[var(--color-text)]'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        )}
      </main>

      {showLoginPrompt && (
        <LoginPromptModal onClose={() => setShowLoginPrompt(false)} />
      )}

      {showBookingForm && bookingTour && (
        <BookingFormModal
          tour={bookingTour}
          onClose={() => { setShowBookingForm(false); setBookingTour(null) }}
          onSuccess={(data) => { setShowBookingForm(false); setBookingTour(null); setConfirmData(data) }}
        />
      )}

      {confirmData && (
        <BookingConfirmModal data={confirmData} onClose={() => setConfirmData(null)} />
      )}
    </div>
  )
}
