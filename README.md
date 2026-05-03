# NammaKelsa — Frontend

Next.js frontend for the NammaKelsa skill verification platform. Implements the citizen worker portal, officer dashboard, and super admin panel. Uses a Backend For Frontend (BFF) pattern — all API calls are proxied through Next.js server-side route handlers so the backend JWT token is never exposed to browser JavaScript.

## Tech Stack

- **Next.js 16** with App Router
- **TypeScript**
- **Tailwind CSS v4**
- **httpOnly cookies** for secure token storage (BFF pattern)
- **Next.js Middleware** for server-side route protection

## Security Model

| Concern | Solution |
|---------|---------|
| Token storage | httpOnly cookie `nk_token` — JS cannot read it |
| Backend URL | Server-only env var `API_BASE_URL` (no `NEXT_PUBLIC_` prefix) |
| Route protection | `middleware.ts` decodes JWT from cookie, checks role + expiry |
| Clickjacking | `X-Frame-Options: DENY` security header |
| MIME sniffing | `X-Content-Type-Options: nosniff` |

## BFF Route Handlers

| Route | Description |
|-------|-------------|
| `POST /api/auth/citizen/send-otp` | Proxies to backend, forwards response |
| `POST /api/auth/citizen/verify-otp` | Proxies to backend, sets `nk_token` httpOnly cookie |
| `POST /api/auth/admin/send-otp` | Officer/admin OTP proxy |
| `POST /api/auth/admin/verify-otp` | Officer/admin login — sets cookies |
| `POST /api/auth/logout` | Deletes all auth cookies |

## Login Pages

| Path | Role |
|------|------|
| `/login/citizen` | Workers / job seekers |
| `/login/officer` | Field officers |
| `/login/admin` | Super admins |

## Related Repositories

| Service | Repository |
|---------|-----------|
| Backend API (FastAPI) | https://github.com/a-nnurag/namma_backend |
| ML Service | https://github.com/a-nnurag/namma_mlservice |
| Infrastructure (Docker + DB init) | https://github.com/a-nnurag/namma_infra |

## Local Development

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.local.example .env.local
# Set API_BASE_URL=http://localhost:8001

# 3. Run dev server
npm run dev
# App available at http://localhost:3000
```

## Environment Variables

| Variable | Description | Exposed to browser? |
|----------|-------------|---------------------|
| `API_BASE_URL` | Backend API URL (server-side only) | No |
| `NEXT_PUBLIC_APP_NAME` | Display name | Yes |
