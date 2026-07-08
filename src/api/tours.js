import { client } from './client.js'

export async function fetchAvailableTours(params = {}) {
  const { data } = await client.get('/v1/tours/available', { params })
  return data
}

export async function fetchDestinations(query) {
  const { data } = await client.get('/v1/tours/destinations', { params: { destination: query } })
  return data.destinations || []
}

export async function fetchTourById(id) {
  const { data } = await client.get(`/v1/tours/${id}`)
  return data
}

export async function fetchTourReviews(id, params = {}) {
  const { data } = await client.get(`/v1/tours/${id}/reviews`, { params })
  return data
}
