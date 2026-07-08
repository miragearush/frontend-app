import { client } from './client.js'

export async function createReview(tourId, payload) {
  const { data } = await client.post(`/v1/tours/${tourId}/feedbacks`, payload)
  return data
}

export async function getReview(tourId) {
  const { data } = await client.get(`/v1/tours/${tourId}/feedbacks`)
  return data
}

export async function updateReview(tourId, payload) {
  const { data } = await client.put(`/v1/tours/${tourId}/feedbacks`, payload)
  return data
}
