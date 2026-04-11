# Kundali App — Admin Panel (v5)

A modern, full-featured React admin panel for the Kundali App backend API.

## Tech Stack

- **React 18** + **Vite** — fast dev & build tooling
- **React Router v6** — client-side routing with protected routes
- **React Hook Form** — performant form management & validation
- **Axios** — HTTP client with JWT interceptors & silent auto-refresh
- **Tailwind CSS** + CSS custom properties — full dark/light theme
- **react-hot-toast** — theme-aware toast notifications
- **Lucide React** — icons

## Getting Started

```bash
cd admin-panel
cp .env.example .env        # set VITE_API_URL=http://localhost:3000/api
npm install
npm run dev                 # http://localhost:3001
```

## Auth Flow (v5 — HttpOnly Cookie)

### How it works
1. **Login** (`POST /api/admin/auth/login`) — server returns `accessToken` in the JSON body AND sets an `HttpOnly` refresh cookie. The access token is stored **in memory only** (never localStorage).
2. **Every API request** — `withCredentials: true` is set on the Axios instance, so the HttpOnly cookie is sent automatically with every request.
3. **Bootstrap / page reload** — on mount, `AuthContext` calls `POST /api/admin/auth/refresh`. If the HttpOnly cookie is valid, a new access token is returned and the session is silently restored. If not, the login screen is shown.
4. **Silent refresh on 401** — the Axios response interceptor catches any 401, calls `/refresh` once, retries all queued requests with the new token.
5. **Logout** (`POST /api/admin/auth/logout`) — server clears the HttpOnly cookie. Client clears the in-memory token.

### Security model
- Access token: in-memory only (not localStorage / sessionStorage) — gone on tab close
- Refresh token: HttpOnly cookie — immune to XSS
- CSRF: mitigated by requiring the `Authorization: Bearer <token>` header (SameSite cookie alone is not enough; the double-submit pattern is not needed here because the short-lived access token is the primary credential)

## API Endpoints Used

### Auth (all public)
| Method | Endpoint | Notes |
|--------|----------|-------|
| POST | `/admin/auth/login` | Returns accessToken + sets HttpOnly cookie |
| POST | `/admin/auth/logout` | **NEW** — clears HttpOnly cookie |
| POST | `/admin/auth/refresh` | No body — cookie sent automatically |
| POST | `/admin/auth/forgot-password` | |
| POST | `/admin/auth/reset-password` | |

### Profile (authenticated)
| Method | Endpoint |
|--------|----------|
| GET | `/admin/auth/profile` |
| PATCH | `/admin/auth/profile` |
| POST | `/admin/auth/change-password` |

### Admin Management (superadmin only)
| Method | Endpoint |
|--------|----------|
| POST | `/admin/auth/register` |
| GET | `/admin/auth/admins` |
| PATCH | `/admin/auth/admins/:id/status` |
| PATCH | `/admin/auth/admins/:id/permissions` |

### Notifications (manageNotifications permission)
| Method | Endpoint |
|--------|----------|
| GET | `/notifications/types` (public) |
| POST | `/notifications/send` |
| POST | `/notifications/send-to-user` |
| POST | `/notifications/broadcast` |
| POST | `/notifications/daily-horoscope` |

### Horoscope (read: public · write: manageHoroscope)
| Method | Endpoint | Auth |
|--------|----------|------|
| GET | `/horoscope/signs` | Public |
| GET | `/horoscope/today` | Public |
| GET | `/horoscope/:sign` | Public |
| GET | `/horoscope/:sign/history` | Public |
| GET | `/horoscope/coverage` | **NEW** — manageHoroscope |
| POST | `/horoscope/scrape/all` | manageHoroscope |
| POST | `/horoscope/scrape/:sign` | manageHoroscope |

### Health Astrology (read: public · write: manageHealthData)
| Method | Endpoint | Auth |
|--------|----------|------|
| GET | `/health-astrology/reading` | Public |
| POST | `/health-astrology/reading` | Public |
| GET | `/health-astrology/combinations` | Public |
| GET | `/health-astrology/rashi/:rashi` | Public |
| POST | `/health-astrology/seed` | manageHealthData |
| POST | `/health-astrology/upsert` | manageHealthData |

### App Users (manageUsers permission)
| Method | Endpoint |
|--------|----------|
| GET | `/users` |
| GET | `/users/:id` |
| PUT | `/users/:id` |
| DELETE | `/users/:id` |

## Project Structure

```
src/
├── api/
│   └── index.js          # Axios + tokenStore (in-memory) + all API modules
├── components/
│   ├── admins/            # RegisterAdminModal, PermissionsModal
│   ├── common/            # Badge, Modal, Spinner, ThemeToggle, Pagination…
│   └── layout/            # DashboardLayout, Sidebar (with async logout), Header
├── context/
│   ├── AuthContext.jsx    # Silent refresh on boot, in-memory token, POST /logout
│   └── ThemeContext.jsx   # dark/light/system preference, localStorage persistence
└── pages/
    ├── LoginPage.jsx
    ├── ForgotPasswordPage.jsx
    ├── ResetPasswordPage.jsx  # uses tokenStore (no localStorage)
    ├── DashboardPage.jsx
    ├── AdminsPage.jsx
    ├── NotificationsPage.jsx
    ├── HoroscopePage.jsx      # coverage panel, language switcher (en/hi/mr)
    ├── HealthDataPage.jsx
    ├── UsersPage.jsx
    └── ProfilePage.jsx        # Appearance/theme section
```
