import { client } from './client.js'

function normalize(err) {
  const axiosErr = err
  if (axiosErr.response?.data) {
    return { ...axiosErr.response.data, status: axiosErr.response.status }
  }
  return { status: 0, error: 'Network error' }
}

/**
 * Step 1 – Request a verification code.
 * POST /v1/auth/forgot-password  { email }
 */
export async function forgotPassword(email) {
  try {
    const { data } = await client.post('/v1/auth/forgot-password', { email })
    return data
  } catch (err) {
    throw normalize(err)
  }
}

/**
 * Step 2 – Validate the verification code.
 * POST /v1/auth/verify-code  { email, verificationCode }
 */
export async function verifyCode(email, verificationCode) {
  try {
    const { data } = await client.post('/v1/auth/verify-code', { email, verificationCode })
    return data
  } catch (err) {
    throw normalize(err)
  }
}

/**
 * Step 3 – Reset the password.
 * POST /v1/auth/reset-password  { email, verificationCode, newPassword }
 */
export async function resetPassword(email, verificationCode, newPassword) {
  try {
    const { data } = await client.post('/v1/auth/reset-password', { email, verificationCode, newPassword })
    return data
  } catch (err) {
    throw normalize(err)
  }
}
