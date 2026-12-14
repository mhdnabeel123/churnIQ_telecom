const rawBase = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '')
const API_BASE = rawBase ? (rawBase.endsWith('/api') ? rawBase : `${rawBase}/api`) : '/api'

async function request(path, options = {}) {
  const url = `${API_BASE}${path}`
  const isFormData = options.body instanceof FormData

  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(options.headers || {}),
  }

  const response = await fetch(url, {
    ...options,
    headers,
  })

  let data = null
  const text = await response.text()
  try {
    data = text ? JSON.parse(text) : null
  } catch {
    data = { detail: text || 'Invalid server response' }
  }

  if (!response.ok) {
    const message = data?.detail || data?.message || `Request failed (${response.status})`
    const error = new Error(message)
    error.status = response.status
    error.data = data
    throw error
  }

  return data
}

export const api = {
  getHealth: () => request('/health'),

  getDashboard: () => request('/dashboard'),

  getCustomers: (params = {}) => {
    const searchParams = new URLSearchParams()
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '' && value !== 'all') {
        searchParams.set(key, String(value))
      }
    })
    const query = searchParams.toString()
    return request(`/customers${query ? `?${query}` : ''}`)
  },

  predictChurn: (payload) =>
    request('/predict', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  uploadDataset: (file) => {
    const formData = new FormData()
    formData.append('file', file)
    return request('/upload', {
      method: 'POST',
      body: formData,
    })
  },

  getModelMetrics: () => request('/model-metrics'),

  getFeatureImportance: () => request('/feature-importance'),

  retrainModel: () =>
    request('/retrain', {
      method: 'POST',
    }),
}

