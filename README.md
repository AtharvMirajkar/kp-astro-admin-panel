# Kundali App — Admin Panel

A modern, full-featured React admin panel for the Kundali App backend API.

## Tech Stack

- **React 18** + **Vite** — fast dev & build tooling
- **React Router v6** — client-side routing with protected routes
- **React Hook Form** — performant form management & validation
- **Axios** — HTTP client with JWT interceptors & auto-refresh
- **Tailwind CSS** — utility-first styling
- **react-hot-toast** — toast notifications
- **Lucide React** — icons

## Features

### Authentication
- Login with email & password
- Forgot password flow (email link)
- Reset password via token (auto-login on success)
- JWT access token + refresh token (auto-refresh on 401)
- Protected routes (redirects unauthenticated users)

### Dashboard
- Welcome banner with last-login info
- Live stats: total / active / inactive admins, superadmin count
- Recent admins table (superadmin only)
- Permissions overview card (non-superadmin)

### Admin Management (Superadmin only)
- Paginated admin list with search, role & status filters
- Create new admin with role + granular permissions
- Toggle admin active/inactive status
- Edit role & permissions per admin
- Inline action menu per row

### Profile
- Update display name
- Change password (with confirmation)
- Permissions overview panel
- Account metadata (last login, joined date)

## Project Structure

```
src/
├── api/           # Axios client + authAPI + adminAPI
├── components/
│   ├── common/    # Reusable UI (Modal, Badge, Spinner, Pagination…)
│   ├── layout/    # DashboardLayout, Sidebar, Header, AuthLayout
│   └── admins/    # RegisterAdminModal, PermissionsModal
├── context/       # AuthContext (login, logout, token restore)
├── pages/         # LoginPage, ForgotPassword, ResetPassword,
│                  # DashboardPage, AdminsPage, ProfilePage
└── index.css      # Tailwind + global component classes
```

## Getting Started

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment
```bash
cp .env.example .env
# Edit .env — set VITE_API_URL to your backend
```

### 3. Run development server
```bash
npm run dev
# Opens at http://localhost:3001
```

### 4. Build for production
```bash
npm run build
npm run preview
```

## API Endpoints Used

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/admin/auth/login` | Login |
| POST | `/admin/auth/refresh` | Refresh access token |
| POST | `/admin/auth/forgot-password` | Send reset email |
| POST | `/admin/auth/reset-password` | Reset password |
| GET | `/admin/auth/profile` | Get own profile |
| PATCH | `/admin/auth/profile` | Update name |
| POST | `/admin/auth/change-password` | Change password |
| POST | `/admin/auth/register` | Create admin (superadmin) |
| GET | `/admin/auth/admins` | List admins (superadmin) |
| PATCH | `/admin/auth/admins/:id/status` | Toggle status (superadmin) |
| PATCH | `/admin/auth/admins/:id/permissions` | Update permissions (superadmin) |

## Default Credentials (seed script)

See `backend/scripts/seedSuperAdmin.js` for the initial superadmin setup.
