import { client } from './client.js'

export async function fetchAdminFeedbacks({ rating, tourType, flaggedOnly } = {}) {
  const params = {}
  if (rating) params.rating = rating
  if (tourType) params.tourType = tourType
  if (flaggedOnly) params.flaggedOnly = true
  const { data } = await client.get('/v1/admin/feedbacks', { params })
  return data
}

export async function toggleFeedbackVisibility(id, visible) {
  const { data } = await client.put(`/v1/admin/feedbacks/${id}/visibility`, { visible })
  return data
}
