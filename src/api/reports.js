import axios from 'axios'
import { TOKEN_KEY } from './client.js'

const REPORT_API_BASE = (import.meta.env.VITE_REPORT_API_BASE_URL || 'http://localhost:8081').replace(/\/$/, '')

export const reportClient = axios.create({
  baseURL: `${REPORT_API_BASE}/api/v1/reports`,
  headers: { 'Content-Type': 'application/json' },
})

reportClient.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY)
  if (token) {
    config.headers = config.headers ?? {}
    config.headers['Authorization'] = `Bearer ${token}`
  }
  return config
})

export async function fetchAnalytics(weekStart) {
  const params = {}
  if (weekStart) params.weekStart = weekStart
  const { data } = await reportClient.get('/analytics', { params })
  return data
}

export async function fetchHistory({ page = 0, size = 20, type } = {}) {
  const params = { page, size }
  if (type) params.type = type
  const { data } = await reportClient.get('/history', { params })
  return data
}

export async function fetchHistoryItem(id) {
  const { data } = await reportClient.get(`/history/${id}`)
  return data
}

export async function generateWeekly({ weekStart, recipients, sendEmail } = {}) {
  const { data } = await reportClient.post('/generate-weekly', {
    weekStart: weekStart || null,
    recipients: recipients || null,
    sendEmail: sendEmail !== false,
  })
  return data
}

export async function generateTabular({ reportType = 'STAFF_PERFORMANCE', startDate } = {}) {
  const { data } = await reportClient.post('/generate', {
    reportType,
    startDate: startDate || null,
  })
  return data
}

function normalizeAnalysis(data) {
  return {
    ...data,
    keyTrends: data?.key_trends ?? data?.keyTrends ?? [],
    potentialIssues: data?.potential_issues ?? data?.potentialIssues ?? [],
    riskLevel: data?.risk_level ?? data?.riskLevel ?? null,
  }
}

export async function analyzeReport({ reportType = 'STAFF_PERFORMANCE', weekStart, file } = {}) {
  const formData = new FormData()
  formData.append('reportType', reportType)
  if (weekStart) formData.append('weekStart', weekStart)
  if (file) formData.append('file', file)

  const { data } = await reportClient.post('/analysis', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return normalizeAnalysis(data)
}

export async function analyzeUploadedReport({ weekStart, file } = {}) {
  const formData = new FormData()
  if (weekStart) formData.append('weekStart', weekStart)
  if (file) formData.append('file', file)

  const { data } = await reportClient.post('/analysis/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return normalizeAnalysis(data)
}

export async function resendReport(id, recipients) {
  const { data } = await reportClient.post(`/resend/${id}`, { recipients: recipients || null })
  return data
}

export function downloadReportUrl(id) {
  return `${REPORT_API_BASE}/api/v1/reports/download/${id}`
}

export async function downloadReport(id, fileName) {
  const response = await reportClient.get(`/download/${id}`, { responseType: 'blob' })
  const url = window.URL.createObjectURL(new Blob([response.data]))
  const a = document.createElement('a')
  a.href = url
  a.download = fileName || `report-${id}.xlsx`
  document.body.appendChild(a)
  a.click()
  a.remove()
  window.URL.revokeObjectURL(url)
}
