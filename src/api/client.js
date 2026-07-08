import axios from 'axios'

export const TOKEN_KEY = 'ta.jwt'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || ''

export const client = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  headers: { 'Content-Type': 'application/json' },
})

client.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY)
  if (token) {
    config.headers = config.headers ?? {}
    config.headers['Authorization'] = `Bearer ${token}`
  }
  return config
})

let onUnauthorized = null
let onForbidden = null

export function setUnauthorizedHandler(fn) {
  onUnauthorized = fn
}

export function setForbiddenHandler(fn) {
  onForbidden = fn
}

client.interceptors.response.use(
  (res) => res,
  (err) => {
    const sentAuth = Boolean(err.config?.headers?.Authorization)
    if (err.response?.status === 401 && sentAuth && onUnauthorized) {
      onUnauthorized()
    }
    // Handle 403 - user blocked/suspended
    if (err.response?.status === 403 && sentAuth && onForbidden) {
      onForbidden()
    }
    return Promise.reject(err)
  },
)
