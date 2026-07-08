import { client } from './client.js'

function normalize(err) {
  const axiosErr = err
  if (axiosErr.response?.data) {
    return { ...axiosErr.response.data, status: axiosErr.response.status }
  }
  return { status: 0, error: 'Network error', fieldErrors: {} }
}

export async function signUp(payload) {
  try {
    const { data } = await client.post('/v1/auth/sign-up', payload)
    return data
  } catch (err) {
    throw normalize(err)
  }
}

export async function signIn(payload) {
  try {
    const { data } = await client.post('/v1/auth/sign-in', payload)
    return data
  } catch (err) {
    throw normalize(err)
  }
}

// ─── Multi-step registration ──────────────────────────────────────────────────

/**
 * Step 1 – Submit firstName, lastName, email.
 * Triggers OTP to be sent to the provided email.
 */
export async function initiateRegistration(payload) {
  try {
    const { data } = await client.post('/v1/auth/registration/initiate', payload)
    return data
  } catch (err) {
    throw normalize(err)
  }
}

/**
 * Step 2 – Submit email + verificationCode to confirm ownership.
 */
export async function verifyRegistrationCode(payload) {
  try {
    const { data } = await client.post('/v1/auth/registration/verify', payload)
    return data
  } catch (err) {
    throw normalize(err)
  }
}

/**
 * Resend OTP to a pending (unverified) registration email.
 */
export async function resendRegistrationCode(email) {
  try {
    const { data } = await client.post('/v1/auth/registration/resend-code', { email })
    return data
  } catch (err) {
    throw normalize(err)
  }
}

/**
 * Step 3 – Submit email, password, confirmPassword to finalize the account.
 */
export async function completeRegistration(payload) {
  try {
    const { data } = await client.post('/v1/auth/registration/complete', payload)
    return data
  } catch (err) {
    throw normalize(err)
  }
}

/**
 * Fetch a new CAPTCHA challenge (captchaId + base64 image).
 */
export async function getCaptcha() {
  try {
    const { data } = await client.get('/v1/captcha')
    return data
  } catch (err) {
    throw normalize(err)
  }
}
