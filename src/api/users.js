import { client } from './client.js'

function normalize(err) {
  const axiosErr = err
  if (axiosErr.response?.data) {
    return { ...axiosErr.response.data, status: axiosErr.response.status }
  }
  return { status: 0, error: 'Network error', fieldErrors: {} }
}

export async function getUser() {
  try {
    const { data } = await client.get('/v1/users/me')
    return data
  } catch (err) {
    throw normalize(err)
  }
}

export async function updateUserName(payload) {
  try {
    const { data } = await client.put('/v1/users/me/name', payload)
    return data
  } catch (err) {
    throw normalize(err)
  }
}

export async function updateUserImage(imageBase64) {
  try {
    const { data } = await client.put('/v1/users/me/image', { imageBase64 })
    return data
  } catch (err) {
    throw normalize(err)
  }
}

export async function updatePassword(payload) {
  try {
    const { data } = await client.put('/v1/users/me/password', payload)
    return data
  } catch (err) {
    throw normalize(err)
  }
}

export async function changeEmail(payload) {
  try {
    const { data } = await client.put('/v1/users/me/email', payload)
    return data
  } catch (err) {
    throw normalize(err)
  }
}

export async function confirmEmailChange(confirmationToken) {
  try {
    const { data } = await client.post('/v1/users/email/confirm', { confirmationToken })
    return data
  } catch (err) {
    throw normalize(err)
  }
}
