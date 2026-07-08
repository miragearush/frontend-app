import { client } from './client.js'

export async function createBooking(payload) {
  const { data } = await client.post('/v1/bookings', payload)
  return data
}

export async function fetchMyBookings(userId) {
  const { data } = await client.get('/v1/bookings', { params: { userId } })
  return data
}

export async function fetchBookings(status) {
  const params = {}
  if (status) params.status = status
  const { data } = await client.get('/v1/bookings/agent', { params })
  const bookings = data.bookings || data || []
  // Map API response to the shape BookingCard expects
  return bookings.map(b => {
    const pending = b.pendingChanges || null
    return ({
    id: b.id,
    tourId: b.tourId,
    status: b.state,
    tourImageUrl: b.tourImageUrl,
    tourName: b.name,
    tourDestination: b.destination,
    tourRating: b.rating,
    startDate: pending?.startDate || b.rawDate,
    duration: pending?.duration || b.rawDuration,
    mealPlan: pending?.mealPlan || b.rawMealPlan || b.tourDetails?.mealPlan,
    totalPrice: pending?.totalPrice || b.tourDetails?.totalPrice,
    adults: pending?.adults ?? b.rawAdults,
    children: pending?.children ?? b.rawChildren,
    customerName: pending?.personalDetails?.[0]
      ? `${pending.personalDetails[0].firstName} ${pending.personalDetails[0].lastName}`.trim()
      : b.customerName,
    customerEmail: b.customerEmail,
    documents: b.tourDetails?.documents,
    freeCancellationUntil: pending?.freeCancellationDate || b.freeCancellationDate,
    personalDetails: pending?.personalDetails || b.personalDetails,
    canceledBy: b.canceledBy,
    canceledFromState: b.canceledFromState,
    cancelReason: b.cancelReason,
    pendingChanges: pending,
  })
  })
}

export async function confirmBooking(id) {
  const { data } = await client.post(`/v1/bookings/${id}/confirm`)
  return data
}

export async function cancelBooking(id, cancelReason) {
  const { data } = await client.delete(`/v1/bookings/${id}/cancel`, {
    data: cancelReason ? { cancellationReason: cancelReason } : {}
  })
  return data
}

export async function editBooking(id, payload) {
  const { data } = await client.put(`/v1/bookings/${id}`, payload)
  return data
}

export async function updateBooking(id, payload) {
  const { data } = await client.put(`/v1/bookings/${id}`, payload)
  return data
}

export async function acceptPendingChanges(id) {
  const { data } = await client.patch(`/v1/bookings/${id}/accept-changes`)
  return data
}

export async function declinePendingChanges(id) {
  const { data } = await client.patch(`/v1/bookings/${id}/decline-changes`)
  return data
}

export async function uploadDocuments(bookingId, payload) {
  const { data } = await client.post(`/v1/bookings/${bookingId}/documents`, payload)
  return data
}

export async function fetchDocuments(bookingId) {
  const { data } = await client.get(`/v1/bookings/${bookingId}/documents`)
  return data
}

export async function deleteDocument(bookingId, documentId) {
  const { data } = await client.delete(`/v1/bookings/${bookingId}/documents/${documentId}`)
  return data
}
