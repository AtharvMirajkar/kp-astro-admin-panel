import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_URL || "/api";

// ── In-memory access token store ──────────────────────────────────────────────
// Access token lives ONLY in memory (never localStorage/sessionStorage).
// The HttpOnly refresh cookie is sent automatically by the browser on every
// request because withCredentials: true is set below.
let _accessToken = null;

export const tokenStore = {
  get: () => _accessToken,
  set: (token) => {
    _accessToken = token;
  },
  clear: () => {
    _accessToken = null;
  },
};

// ── Axios instance ────────────────────────────────────────────────────────────
const api = axios.create({
  baseURL: BASE_URL,
  timeout: 20000,
  headers: { "Content-Type": "application/json" },
  withCredentials: true, // ← sends HttpOnly refresh cookie on every request
});

// ── Request interceptor: attach in-memory access token ───────────────────────
api.interceptors.request.use(
  (config) => {
    const token = tokenStore.get();
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error),
);

// ── Response interceptor: silent 401 → refresh → retry ───────────────────────
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((p) => (error ? p.reject(error) : p.resolve(token)));
  failedQueue = [];
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    const isRefreshCall = originalRequest.url === "/admin/auth/refresh";

    if (isRefreshCall) {
      return Promise.reject(error);
    }

    if (error.response?.status === 401 && !originalRequest._retry) {
      // Queue concurrent failed requests while refreshing
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return api(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        // No body needed — HttpOnly cookie is sent automatically
        const { data } = await api.post("/admin/auth/refresh");
        const newToken = data.data.accessToken;
        tokenStore.set(newToken);
        processQueue(null, newToken);
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        tokenStore.clear();
        window.location.href = "/login";
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  },
);

// ── Auth API ──────────────────────────────────────────────────────────────────
export const authAPI = {
  login: (data) => api.post("/admin/auth/login", data),
  logout: () => api.post("/admin/auth/logout"), // NEW — clears HttpOnly cookie
  refresh: () => api.post("/admin/auth/refresh"), // no body, cookie auto-sent
  register: (data) => api.post("/admin/auth/register", data),
  forgotPassword: (email) => api.post("/admin/auth/forgot-password", { email }),
  resetPassword: (data) => api.post("/admin/auth/reset-password", data),
  getProfile: () => api.get("/admin/auth/profile"),
  updateProfile: (data) => api.patch("/admin/auth/profile", data),
  changePassword: (data) => api.post("/admin/auth/change-password", data),
};

// ── Admin Management API ──────────────────────────────────────────────────────
export const adminAPI = {
  listAdmins: (params) => api.get("/admin/auth/admins", { params }),
  toggleStatus: (id) => api.patch(`/admin/auth/admins/${id}/status`),
  updatePermissions: (id, data) =>
    api.patch(`/admin/auth/admins/${id}/permissions`, data),
};

// ── Notifications API (protected — manageNotifications) ──────────────────────
export const notificationAPI = {
  getTypes: () => api.get("/notifications/types"), // public
  sendToDevice: (data) => api.post("/notifications/send", data),
  sendToUser: (data) => api.post("/notifications/send-to-user", data),
  broadcast: (data) => api.post("/notifications/broadcast", data),
  sendDailyHoroscope: () => api.post("/notifications/daily-horoscope"),
};

// ── Daily Horoscope API ───────────────────────────────────────────────────────
export const horoscopeAPI = {
  // Public (React Native reads these, no auth needed)
  getSigns: () => api.get("/horoscope/signs"),
  // Inside your horoscopeAPI object
  getToday: (date, language = "en") =>
    api.get("/horoscope/today", {
      params: {
        ...(date && { date }), // only send date if provided
        language, // always send language
      },
    }),
  getBySign: (sign, date, lang) =>
    api.get(`/horoscope/${sign}`, {
      params: { ...(date && { date }), ...(lang && { language: lang }) },
    }),
  getHistory: (sign, days = 7, language = "en") =>
    api.get(`/horoscope/${sign}/history`, {
      params: {
        language,
        days,
      },
    }),

  // Protected — manageHoroscope permission
  getCoverage: (date) =>
    api.get("/horoscope/coverage", { params: date ? { date } : {} }), // NEW
  scrapeAll: () => api.post("/horoscope/scrape/all"),
  scrapeSign: (sign, lang) =>
    api.post(`/horoscope/scrape/${sign}`, {}, { params: lang ? { lang } : {} }),
};

// ── Health Astrology API ──────────────────────────────────────────────────────
export const healthAPI = {
  // Public
  getReading: (params) => api.get("/health-astrology/reading", { params }),
  getCombinations: (language) =>
    api.get("/health-astrology/combinations", { params: { language } }),
  getByRashi: (rashi, language) =>
    api.get(`/health-astrology/rashi/${rashi}`, { params: { language } }),
  // Protected — manageHealthData
  seed: () => api.post("/health-astrology/seed"),
  upsert: (data) => api.post("/health-astrology/upsert", data),
};

// ── Users (App Users) API (protected — manageUsers) ──────────────────────────
export const usersAPI = {
  getAll: (params) => api.get("/users", { params }),
  getById: (id) => api.get(`/users/${id}`),
  create: (data) => api.post("/users", data),
  update: (id, data) => api.put(`/users/${id}`, data),
  delete: (id) => api.delete(`/users/${id}`),
  updateFcmToken: (data) => api.patch("/users/fcm-token", data),
};

export default api;
