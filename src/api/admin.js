import { client } from './client.js'

function normalize(err) {
  const axiosErr = err
  if (axiosErr.response?.data) {
    return { ...axiosErr.response.data, status: axiosErr.response.status }
  }
  return { status: 0, error: 'Network error' }
}

/**
 * Fetch users for admin dashboard with pagination
 * @param {string} role - TRAVEL_AGENT or ADMIN
 * @param {boolean} includeArchived
 * @param {number} page
 * @param {number} size
 */
export async function getAdminUsers(role, includeArchived = false, page = 0, size = 20) {
  try {
    const params = { includeArchived, page, size }
    if (role) params.role = role
    const { data } = await client.get('/v1/admin/users', { params })
    return data
  } catch (err) {
    throw normalize(err)
  }
}

/**
 * Invite a new user (travel agent or admin)
 */
export async function inviteUser(email, role) {
  try {
    const { data } = await client.post('/v1/admin/users/invite', { email, role })
    return data
  } catch (err) {
    throw normalize(err)
  }
}

/**
 * Block a user
 */
export async function blockUser(id) {
  try {
    const { data } = await client.patch(`/v1/admin/users/${id}/block`)
    return data
  } catch (err) {
    throw normalize(err)
  }
}

/**
 * Activate a user
 */
export async function activateUser(id) {
  try {
    const { data } = await client.patch(`/v1/admin/users/${id}/activate`)
    return data
  } catch (err) {
    throw normalize(err)
  }
}

/**
 * Archive a user
 */
export async function archiveUser(id) {
  try {
    const { data } = await client.patch(`/v1/admin/users/${id}/archive`)
    return data
  } catch (err) {
    throw normalize(err)
  }
}

/**
 * Unarchive a user (restore from archived state)
 */
export async function unarchiveUser(id) {
  try {
    const { data } = await client.patch(`/v1/admin/users/${id}/unarchive`)
    return data
  } catch (err) {
    throw normalize(err)
  }
}

/**
 * Delete a user (admin or travel agent). Admin cannot delete themselves.
 */
export async function deleteUser(id) {
  try {
    const { data } = await client.delete(`/v1/admin/users/${id}`)
    return data
  } catch (err) {
    throw normalize(err)
  }
}

