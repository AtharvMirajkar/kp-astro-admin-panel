import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_URL || '/api'

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
})

// ── Request interceptor: attach access token ──────────────────────────────────
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken')
    if (token) config.headers.Authorization = `Bearer ${token}`
    return config
  },
  (error) => Promise.reject(error)
)

// ── Response interceptor: auto-refresh token on 401 ──────────────────────────
let isRefreshing = false
let failedQueue = []

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) prom.reject(error)
    else prom.resolve(token)
  })
  failedQueue = []
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject })
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`
            return api(originalRequest)
          })
          .catch((err) => Promise.reject(err))
      }

      originalRequest._retry = true
      isRefreshing = true

      try {
        const refreshToken = localStorage.getItem('refreshToken')
        if (!refreshToken) throw new Error('No refresh token')

        const { data } = await axios.post(`${BASE_URL}/admin/auth/refresh`, { refreshToken })
        const newToken = data.data.accessToken

        localStorage.setItem('accessToken', newToken)
        api.defaults.headers.common.Authorization = `Bearer ${newToken}`
        processQueue(null, newToken)

        originalRequest.headers.Authorization = `Bearer ${newToken}`
        return api(originalRequest)
      } catch (refreshError) {
        processQueue(refreshError, null)
        localStorage.removeItem('accessToken')
        localStorage.removeItem('refreshToken')
        window.location.href = '/login'
        return Promise.reject(refreshError)
      } finally {
        isRefreshing = false
      }
    }

    return Promise.reject(error)
  }
)

// ── Auth API ──────────────────────────────────────────────────────────────────
export const authAPI = {
  login: (data) => api.post('/admin/auth/login', data),
  register: (data) => api.post('/admin/auth/register', data),
  forgotPassword: (email) => api.post('/admin/auth/forgot-password', { email }),
  resetPassword: (data) => api.post('/admin/auth/reset-password', data),
  refreshToken: (refreshToken) => api.post('/admin/auth/refresh', { refreshToken }),
  getProfile: () => api.get('/admin/auth/profile'),
  updateProfile: (data) => api.patch('/admin/auth/profile', data),
  changePassword: (data) => api.post('/admin/auth/change-password', data),
}

// ── Admin Management API ──────────────────────────────────────────────────────
export const adminAPI = {
  listAdmins: (params) => api.get('/admin/auth/admins', { params }),
  toggleStatus: (id) => api.patch(`/admin/auth/admins/${id}/status`),
  updatePermissions: (id, data) => api.patch(`/admin/auth/admins/${id}/permissions`, data),
}

// ── Notifications API ─────────────────────────────────────────────────────────
export const notificationAPI = {
  getTypes: () => api.get('/notifications/types'),
  sendToDevice: (data) => api.post('/notifications/send', data),
  sendToUser: (data) => api.post('/notifications/send-to-user', data),
  broadcast: (data) => api.post('/notifications/broadcast', data),
  sendDailyHoroscope: () => api.post('/notifications/daily-horoscope'),
}

// ── Daily Horoscope API ───────────────────────────────────────────────────────
export const horoscopeAPI = {
  getSigns: () => api.get('/horoscope/signs'),
  getToday: (date) => api.get('/horoscope/today', { params: date ? { date } : {} }),
  getBySign: (sign, date) => api.get(`/horoscope/${sign}`, { params: date ? { date } : {} }),
  getHistory: (sign, days) => api.get(`/horoscope/${sign}/history`, { params: { days } }),
  scrapeAll: () => api.post('/horoscope/scrape/all'),
  scrapeSign: (sign) => api.post(`/horoscope/scrape/${sign}`),
}

// ── Health Astrology API ──────────────────────────────────────────────────────
export const healthAPI = {
  getReading: (params) => api.get('/health-astrology/reading', { params }),
  getCombinations: (language) => api.get('/health-astrology/combinations', { params: { language } }),
  getByRashi: (rashi, language) => api.get(`/health-astrology/rashi/${rashi}`, { params: { language } }),
  seed: () => api.post('/health-astrology/seed'),
  upsert: (data) => api.post('/health-astrology/upsert', data),
}

// ── Users (App Users) API ─────────────────────────────────────────────────────
export const usersAPI = {
  getAll: (params) => api.get('/users', { params }),
  getById: (id) => api.get(`/users/${id}`),
  create: (data) => api.post('/users', data),
  update: (id, data) => api.put(`/users/${id}`, data),
  delete: (id) => api.delete(`/users/${id}`),
  updateFcmToken: (data) => api.patch('/users/fcm-token', data),
}

export default api
