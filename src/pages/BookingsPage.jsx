import { useEffect, useState } from 'react'
import { useAuth } from '../auth/AuthContext.jsx'
import { fetchBookings } from '../api/bookings.js'
import { fetchTourById } from '../api/tours.js'
import Navbar from '../components/Navbar.jsx'
import BookingCard from '../components/BookingCard.jsx'
import BookingFormModal from '../components/BookingFormModal.jsx'
import BookingConfirmModal from '../components/BookingConfirmModal.jsx'
import ConfirmModal from '../components/ConfirmModal.jsx'
import CancelModal from '../components/CancelModal.jsx'
import Toast from '../components/Toast.jsx'
import DocumentsModal from '../components/DocumentsModal.jsx'

const TABS = [
  { key: null, label: 'All tours' },
  { key: 'BOOKED', label: 'Booked' },
  { key: 'CONFIRMED', label: 'Confirmed' },
  { key: 'STARTED', label: 'Started' },
  { key: 'FINISHED', label: 'Finished' },
  { key: 'CANCELED', label: 'Canceled' },
]

export default function BookingsPage() {
  const { user } = useAuth()
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState(null)

  // Modals
  const [confirmBooking, setConfirmBooking] = useState(null)
  const [cancelBooking, setCancelBooking] = useState(null)
  const [editBooking, setEditBooking] = useState(null)
  const [editTour, setEditTour] = useState(null)
  const [confirmData, setConfirmData] = useState(null)
  const [showToast, setShowToast] = useState(false)
  const [toastMessage, setToastMessage] = useState('')
  const [documentsBookingId, setDocumentsBookingId] = useState(null)

  const loadBookings = async () => {
    setLoading(true)
    try {
      const data = await fetchBookings(activeTab)
      setBookings(data)
    } catch (e) {
      console.error('Failed to fetch bookings', e)
      setBookings([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadBookings()
  }, [activeTab])

  const handleConfirmDone = () => {
    setConfirmBooking(null)
    setToastMessage('Tour has been confirmed successfully.')
    setShowToast(true)
    loadBookings()
  }

  const handleCancelDone = () => {
    setCancelBooking(null)
    loadBookings()
  }

  const handleEditDone = (result) => {
    setEditBooking(null)
    setEditTour(null)
    setConfirmData(result)
    loadBookings()
  }

  const handleEditClick = async (booking) => {
    try {
      const fullTour = await fetchTourById(booking.tourId)
      setEditTour(fullTour)
    } catch {
      const totalStr = booking.totalPrice || '$0'
      const totalNum = parseInt(String(totalStr).replace(/\D/g, ''), 10) || 0
      const travelerCount = Math.max(1, (booking.adults || 0) + (booking.children || 0))
      const perPerson = Math.round(totalNum / travelerCount)
      const duration = booking.duration || '7 days'
      setEditTour({
        id: booking.tourId,
        name: booking.tourName,
        destination: booking.tourDestination,
        rating: booking.tourRating,
        durations: [duration],
        mealPlans: booking.mealPlan ? [booking.mealPlan] : [],
        startDates: booking.startDate ? [booking.startDate] : [],
        price: { [duration]: `$${perPerson}` },
        tourImageUrl: booking.tourImageUrl,
      })
    }
    setEditBooking(booking)
  }

  return (
    <div className="min-h-dvh bg-[var(--color-page-bg)]">
      <Navbar user={user} activePage="bookings" />

      <main className="mx-auto max-w-[1400px] px-6 pb-12 2xl:max-w-[1600px]">
        {/* Tabs */}
        <div className="mt-6 flex gap-6 border-b border-[var(--color-border)]">
          {TABS.map((tab) => (
            <button
              key={tab.key ?? 'all'}
              onClick={() => setActiveTab(tab.key)}
              className={`pb-3 text-sm font-semibold transition-colors ${
                activeTab === tab.key
                  ? 'border-b-2 border-[var(--color-primary)] text-[var(--color-primary)]'
                  : 'text-[var(--color-muted)] hover:text-[var(--color-text)]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Bookings grid */}
        {loading && (
          <div className="py-20 text-center text-[var(--color-muted)]">Loading bookings...</div>
        )}
        {!loading && bookings.length === 0 && (
          <div className="py-20 text-center text-[var(--color-muted)]">No bookings found.</div>
        )}
        {!loading && bookings.length > 0 && (
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
            {bookings.map((booking) => (
              <BookingCard
                key={booking.id}
                booking={booking}
                onConfirm={() => setConfirmBooking(booking)}
                onCancel={() => setCancelBooking(booking)}
                onEdit={() => handleEditClick(booking)}
                onViewDocuments={(id) => setDocumentsBookingId(id)}
              />
            ))}
          </div>
        )}
      </main>

      {/* Modals */}
      {confirmBooking && (
        <ConfirmModal
          booking={confirmBooking}
          onClose={() => setConfirmBooking(null)}
          onDone={handleConfirmDone}
        />
      )}
      {cancelBooking && (
        <CancelModal
          booking={cancelBooking}
          onClose={() => setCancelBooking(null)}
          onDone={handleCancelDone}
        />
      )}
      {editBooking && editTour && (
        <BookingFormModal
          tour={editTour}
          editBooking={{
            id: editBooking.id,
            rawDate: editBooking.startDate,
            rawDuration: editBooking.duration,
            rawAdults: editBooking.adults,
            rawChildren: editBooking.children,
            rawMealPlan: editBooking.mealPlan,
            personalDetails: editBooking.personalDetails,
          }}
          onClose={() => { setEditBooking(null); setEditTour(null) }}
          onSuccess={handleEditDone}
        />
      )}
      {confirmData && (
        <BookingConfirmModal
          data={confirmData}
          onClose={() => { setConfirmData(null); setToastMessage('All changes have been saved successfully.'); setShowToast(true) }}
        />
      )}
      {showToast && (
        <Toast
          title="Success"
          message={toastMessage}
          onClose={() => setShowToast(false)}
        />
      )}
      {documentsBookingId && (
        <DocumentsModal
          bookingId={documentsBookingId}
          onClose={() => setDocumentsBookingId(null)}
        />
      )}
    </div>
  )
}
