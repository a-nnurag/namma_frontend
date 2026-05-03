# NammaKelsa Frontend — Next.js PWA Documentation

> **Coding reference for Claude.** Every architectural decision, API contract, component tree, and deployment step is documented here. Use this as the single source of truth when building the frontend.

---

## Table of Contents

1. [Tech Stack](#1-tech-stack)
2. [Project Structure](#2-project-structure)
3. [Adapter Pattern — API Layer](#3-adapter-pattern--api-layer)
4. [All API Endpoints](#4-all-api-endpoints)
5. [State Management](#5-state-management)
6. [Caching Strategy](#6-caching-strategy)
7. [PWA Configuration](#7-pwa-configuration)
8. [Multi-language (i18n)](#8-multi-language-i18n)
9. [UX Design for Rural Workers](#9-ux-design-for-rural-workers)
10. [Page & Component Tree](#10-page--component-tree)
11. [WebSocket Interview Streams](#11-websocket-interview-streams)
12. [Chunked Video Upload](#12-chunked-video-upload)
13. [File Download Handling](#13-file-download-handling)
14. [SEO & Low-Bandwidth Optimization](#14-seo--low-bandwidth-optimization)
15. [Responsive Design System](#15-responsive-design-system)
16. [Authentication Flow](#16-authentication-flow)
17. [Application Flow (Full User Journey)](#17-application-flow-full-user-journey)
18. [Error Handling](#18-error-handling)
19. [Environment Variables](#19-environment-variables)
20. [Production Deployment](#20-production-deployment)

---

## 1. Tech Stack

| Concern | Choice | Reason |
|---|---|---|
| Framework | Next.js 16.2.4 (App Router) | RSC + SSG + ISR, file-based routing, built-in image optimization |
| Language | TypeScript | Type safety mirrors backend Pydantic models |
| Styling | Tailwind CSS + shadcn/ui | Utility-first, small bundle, accessible primitives |
| Data fetching | TanStack Query v5 (React Query) | Cache-first, background refetch, offline support |
| Forms | React Hook Form + Zod | Matches backend validation, minimal re-renders |
| PWA | next-pwa (Workbox) | Service worker, offline cache, install prompt |
| i18n | next-intl | App Router native, JSON message files |
| Icons | Lucide React | Tree-shakable, mobile-friendly |
| Audio recording | MediaRecorder API (browser native) | No library dependency |
| Video recording | MediaRecorder API | Same |
| Notifications | Sonner | Toast notifications with progress |
| HTTP client | Axios (inside adapters only) | Interceptors for auth token injection |

**Do NOT use:**
- Redux (overkill — React Query + Zustand is sufficient)
- react-query v3 (use v5 API)
- @apollo/client (no GraphQL backend)

---

## 2. Project Structure

> **Status (2025-05-03):** Landing page + all three login pages are built and passing `tsc --noEmit` and `next build`. The `[locale]` i18n wrapper, PWA setup, and remaining pages (onboarding, apply, dashboard) are planned — see sections below.

### Current (built)
```
nammafinal/
└── frontend/                         # Next.js 16.2.4, no src/ dir
    ├── app/
    │   ├── globals.css
    │   ├── layout.tsx                # Root layout — NammaKelsa metadata
    │   ├── page.tsx                  # Landing — role selector (Citizen / Officer / Admin)
    │   └── login/
    │       ├── citizen/page.tsx      # OTP login → /dashboard or /register/face
    │       ├── officer/page.tsx      # OTP login → /officer/dashboard (role guard)
    │       └── admin/page.tsx        # OTP login → /admin/dashboard (role guard)
    ├── components/
    │   └── OtpLoginForm.tsx          # Shared two-step phone → OTP form
    ├── lib/
    │   └── api.ts                    # Typed fetch wrappers for all 4 auth endpoints
    ├── .env.local                    # NEXT_PUBLIC_API_BASE_URL, NEXT_PUBLIC_APP_NAME
    └── package.json                  # next 16.2.4, react 19, tailwind 4
```

### Planned (not yet built)
```
frontend/
    ├── public/
    │   ├── manifest.json
    │   ├── icons/                    # PWA icons: 192x192, 512x512, maskable
    │   ├── offline.html
    │   └── robots.txt
    ├── app/
    │   ├── [locale]/                 # i18n wrapper — locale = kn | hi | en | te | ta
    │   │   ├── layout.tsx
    │   │   ├── (onboarding)/
    │   │   │   ├── register/face/page.tsx
    │   │   │   ├── register/aadhaar/page.tsx
    │   │   │   └── status/page.tsx
    │   │   ├── (apply)/
    │   │   │   ├── skills/page.tsx
    │   │   │   ├── apply/[skillId]/page.tsx
    │   │   │   ├── documents/degree/page.tsx
    │   │   │   ├── documents/workexp/page.tsx
    │   │   │   └── interview/
    │   │   │       ├── start/page.tsx
    │   │   │       ├── room/[sessionId]/page.tsx
    │   │   │       └── complete/page.tsx
    │   │   ├── (dashboard)/
    │   │   │   ├── dashboard/page.tsx
    │   │   │   └── result/[applicationId]/page.tsx
    │   │   ├── officer/dashboard/page.tsx
    │   │   └── admin/
    │   │       ├── layout.tsx        # admin-only guard
    │   │       ├── dashboard/page.tsx
    │   │       └── candidate/[userId]/page.tsx
    │   └── api/                      # BFF proxy route handlers
    ├── adapters/                     # Axios-based API adapter layer (mirrors backend pattern)
    │   ├── http.ts
    │   ├── auth.adapter.ts
    │   ├── registration.adapter.ts
    │   ├── skills.adapter.ts
    │   ├── documents.adapter.ts
    │   ├── interview.adapter.ts
    │   ├── application.adapter.ts
    │   └── admin.adapter.ts
    ├── hooks/                        # React Query hooks
    │   ├── useAuth.ts
    │   ├── useSkills.ts
    │   ├── useDocuments.ts
    │   ├── useInterview.ts
    │   ├── useApplication.ts
    │   └── useAdmin.ts
    ├── components/
    │   ├── ui/                       # shadcn/ui primitives
    │   │   ├── layout/
    │   │   │   ├── AppShell.tsx
    │   │   │   ├── BottomNav.tsx
    │   │   │   └── TopBar.tsx
    │   │   ├── auth/
    │   │   │   ├── OtpInput.tsx
    │   │   │   └── PhoneInput.tsx
    │   │   ├── interview/
    │   │   │   ├── AudioRecorder.tsx
    │   │   │   ├── VideoRecorder.tsx
    │   │   │   └── InterviewRoom.tsx
    │   │   ├── documents/
    │   │   │   ├── ChunkedVideoUpload.tsx
    │   │   │   └── DegreeUpload.tsx
    │   │   ├── common/
    │   │   │   ├── LanguagePicker.tsx
    │   │   │   ├── LanguageSelectModal.tsx  # first-visit full-screen lang picker + audio tour trigger
    │   │   │   ├── AudioTour.tsx            # useAudioTour hook (Web Speech Synthesis)
    │   │   │   ├── KarnatakaHeader.tsx      # Govt emblem + NammaKelsa wordmark
    │   │   │   ├── ProgressBar.tsx
    │   │   │   ├── SkeletonCard.tsx
    │   │   │   └── StatusBadge.tsx
    │   │   └── pwa/
    │   │       └── InstallPrompt.tsx
    │   ├── lib/
    │   │   ├── constants.ts          # API_BASE_URL, chunk sizes, topic names
    │   │   ├── token.ts              # JWT store/retrieve from localStorage
    │   │   ├── queryClient.ts        # TanStack Query client config
    │   │   └── utils.ts
    │   ├── store/                    # Zustand — lightweight client state only
    │   │   ├── authStore.ts          # token, user_id, is_registered
    │   │   └── interviewStore.ts     # session_id, ws refs, recording state
    │   ├── types/                    # TypeScript interfaces matching backend responses
    │   │   ├── auth.ts
    │   │   ├── application.ts
    │   │   ├── interview.ts
    │   │   └── verdict.ts
    │   └── middleware.ts             # Next.js middleware: locale redirect + auth guard
    ├── messages/                     # i18n message files
    │   ├── kn.json
    │   ├── hi.json
    │   ├── en.json
    │   ├── te.json
    │   └── ta.json
    ├── next.config.js
    ├── tailwind.config.ts
    ├── tsconfig.json
    ├── .env.local
    └── Dockerfile
```

---

## 3. Adapter Pattern — API Layer

The adapter pattern decouples all API calls from React components. Components only call hooks; hooks only call adapters; adapters call the HTTP instance. This mirrors the backend's `DatabaseAdapter` pattern.

### 3.1 HTTP Instance (`src/adapters/http.ts`)

```typescript
import axios, { AxiosInstance } from "axios";
import { getToken, clearToken } from "@/lib/token";

export function createHttpClient(baseURL: string): AxiosInstance {
  const client = axios.create({ baseURL, timeout: 30_000 });

  // Inject JWT on every request
  client.interceptors.request.use((config) => {
    const token = getToken();
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  });

  // Global 401 → logout
  client.interceptors.response.use(
    (res) => res,
    (err) => {
      if (err.response?.status === 401) {
        clearToken();
        window.location.href = "/login";
      }
      return Promise.reject(err);
    }
  );

  return client;
}

export const apiClient = createHttpClient(
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8001"
);
```

### 3.2 Adapter Interface Pattern

Every adapter exports:
1. A TypeScript interface for request/response shapes
2. Pure async functions (no React hooks, no side-effects)

```typescript
// src/adapters/auth.adapter.ts
import { apiClient } from "./http";

export interface SendOtpRequest { phone: string }
export interface SendOtpResponse { message: string; expires_in: number }
export interface VerifyOtpRequest { phone: string; otp: string }
export interface VerifyOtpResponse { access_token: string; token_type: string }

export const authAdapter = {
  sendOtp: (data: SendOtpRequest) =>
    apiClient.post<SendOtpResponse>("/auth/send-otp", data).then(r => r.data),

  verifyOtp: (data: VerifyOtpRequest) =>
    apiClient.post<VerifyOtpResponse>("/auth/verify-otp", data).then(r => r.data),
};
```

### 3.3 Adapter for Each Domain

See Section 4 for all endpoint details and adapter function signatures.

---

## 4. All API Endpoints

Backend base URL: `http://localhost:8001` (configurable via `NEXT_PUBLIC_API_BASE_URL`)

### 4.1 Auth (`src/adapters/auth.adapter.ts`)

#### Citizen auth
| Method | Path | Request Body | Response |
|---|---|---|---|
| POST | `/auth/send-otp` | `{ phone: "+91XXXXXXXXXX" }` | `{ message, expires_in }` |
| POST | `/auth/verify-otp` | `{ phone, otp }` | `{ token, is_new_user, is_registered, face_registered }` |

#### Officer / Admin auth (added 2025-05-03)
| Method | Path | Request Body | Response |
|---|---|---|---|
| POST | `/admin/auth/send-otp` | `{ phone: "+91XXXXXXXXXX" }` | `{ message, expires_in }` |
| POST | `/admin/auth/verify-otp` | `{ phone, otp }` | `{ token, role, name }` |

**Notes (citizen):**
- Phone must be `+91` prefix + 10 digits starting with 6–9
- OTP is 6 digits, expires in 10 minutes, max 3 wrong attempts
- `token` is a JWT Bearer token — store in `localStorage` key `nk_token`
- JWT role claim: `"user"`

**Notes (officer/admin):**
- Only phones pre-registered in `admin_users` table will receive an actual OTP (all other phones silently succeed to prevent enumeration)
- JWT role claim: `"officer"` or `"super_admin"`
- Store role in `localStorage` key `nk_role`, display name in `nk_name`
- Redis OTP key is namespaced `admin:<phone>` to avoid collision with citizen OTPs
- After verify: officer → `/officer/dashboard`, super_admin → `/admin/dashboard`

### 4.2 Registration (`src/adapters/registration.adapter.ts`)

| Method | Path | Request | Response |
|---|---|---|---|
| POST | `/register/face` | `FormData { file: Blob (JPEG) }` | `{ face_hash, message }` |
| POST | `/register/aadhaar` | `{ aadhaar_number: string }` | `{ message, is_registered }` |
| GET | `/register/status` | — (Bearer token) | `{ is_registered, face_registered, aadhaar_verified, phone }` |

**Notes:**
- Face capture: use `<video>` + canvas `.toBlob()` for JPEG at 640×480
- Aadhaar: 12-digit string (show numeric keyboard on mobile)
- After `is_registered === true` redirect to `/skills`

```typescript
export const registrationAdapter = {
  registerFace: (blob: Blob) => {
    const fd = new FormData();
    fd.append("file", blob, "face.jpg");
    return apiClient.post<{ face_hash: string; message: string }>("/register/face", fd).then(r => r.data);
  },
  registerAadhaar: (aadhaar_number: string) =>
    apiClient.post("/register/aadhaar", { aadhaar_number }).then(r => r.data),
  getStatus: () =>
    apiClient.get<RegistrationStatus>("/register/status").then(r => r.data),
};
```

### 4.3 Skills (`src/adapters/skills.adapter.ts`)

| Method | Path | Request | Response |
|---|---|---|---|
| GET | `/skills` | — | `Skill[]` |
| POST | `/skills/choose` | `{ skill_id: string }` | `{ application_id, skill_name, attempt_number, status }` |
| GET | `/skills/my-applications` | — | `Application[]` |

```typescript
export interface Skill { id: string; name: string; description: string }
export interface Application {
  id: string; skill_id: string; skill_name: string;
  status: ApplicationStatus; attempt_number: number;
  created_at: string; cooldown_until: string | null;
}
export type ApplicationStatus =
  | "DOCUMENTS_PENDING" | "INTERVIEW_PENDING" | "INTERVIEW_DONE"
  | "ML_PROCESSING" | "READY" | "SKILL_TRAINING" | "MANUAL_VERIFICATION"
  | "UNSKILLED" | "FRAUD";
```

### 4.4 Documents (`src/adapters/documents.adapter.ts`)

| Method | Path | Request | Response |
|---|---|---|---|
| POST | `/documents/degree` | `FormData { file: Blob (image), application_id: string }` | `{ document_id, message }` |
| POST | `/documents/workexp/init` | `{ application_id, filename, total_size, total_chunks }` | `{ upload_id }` |
| POST | `/documents/workexp/chunk` | `FormData { upload_id, chunk_index, is_last, chunk: Blob }` | `{ received, complete }` |
| GET | `/documents/workexp/status/{upload_id}` | — | `{ upload_id, status, chunks_received, total_chunks }` |

**Chunk size:** 65536 bytes (64KB). See Section 12 for implementation.

### 4.5 Interview (`src/adapters/interview.adapter.ts`)

| Method | Path | Request | Response |
|---|---|---|---|
| POST | `/interview/start` | query `?application_id=X&language=kn` | `{ session_id, skill_name, language, status }` |
| WS | `/interview/ws/{session_id}` | binary PCM audio frames | binary WAV audio back |
| WS | `/interview/video-ws/{session_id}` | binary JPEG frames | — (one-way) |
| POST | `/interview/end/{session_id}` | — (Bearer token) | `{ status, session_id, cooldown_until, question_count }` |

**Supported languages:** `kn` (Kannada), `hi` (Hindi), `en` (English), `te` (Telugu), `ta` (Tamil)

**WebSocket URLs:**
```
ws://localhost:8001/interview/ws/{session_id}
ws://localhost:8001/interview/video-ws/{session_id}
```
In production replace `ws://` with `wss://`.

See Section 11 for WebSocket implementation.

### 4.6 Application Status & Result (`src/adapters/application.adapter.ts`)

| Method | Path | Response |
|---|---|---|
| GET | `/application/status/{application_id}` | `{ application_id, status, source }` — one-shot poll |
| GET | `/application/status-stream/{application_id}` | SSE stream — `{ status, application_id }` events |
| GET | `/application/result/{application_id}` | `VerdictResponse` |

**SSE notes:**
- Connect after `POST /interview/end` returns
- First SSE event arrives immediately with current status (`ML_PROCESSING`)
- Second event arrives when ML finishes — status is the terminal verdict
- Backend sends `: heartbeat` comments every 20 s; ignore them (`e.data` is empty)
- Disconnect as soon as you receive a terminal status (saves server resources)

```typescript
export interface VerdictResponse {
  application_id: string;
  verdict: "READY" | "SKILL_TRAINING" | "MANUAL_VERIFICATION" | "UNSKILLED" | "FRAUD";
  composite_score: number;        // 0–100
  fraud_score: number;
  fraud_level: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  domain_score: number;
  communication_score: number;
  skill_confidence: number;
  fetched_at: string;
}
```

### 4.7 Admin (`src/adapters/admin.adapter.ts`)

| Method | Path | Query Params | Response |
|---|---|---|---|
| GET | `/admin/candidates` | `page, page_size, skill_name?, status?` | `{ candidates, total, page, page_size }` |
| GET | `/admin/candidate/{user_id}` | — | `CandidateDetail` |
| PUT | `/admin/verdict/{app_id}/override` | — | Body: `{ verdict, notes? }` |
| GET | `/admin/stats` | — | `{ total_candidates, by_status, by_skill }` |
| POST | `/admin/users` | — | `{ users[] }` |

---

## 5. State Management

Use **two layers**:

### 5.1 Server State — TanStack Query

All data that comes from the API lives in React Query cache. Never store API responses in Zustand.

```typescript
// src/lib/queryClient.ts
import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,      // 5 min — avoids re-fetch on tab focus
      gcTime: 10 * 60 * 1000,         // 10 min cache retention
      retry: 2,
      refetchOnWindowFocus: false,    // rural users switch tabs frequently
    },
  },
});
```

### 5.2 Client State — Zustand

Only ephemeral UI state that is NOT from the API.

```typescript
// src/store/authStore.ts
import { create } from "zustand";
import { persist } from "zustand/middleware";

interface AuthState {
  token: string | null;
  userId: string | null;
  isRegistered: boolean;
  setToken: (token: string) => void;
  setUserId: (id: string) => void;
  setRegistered: (v: boolean) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null, userId: null, isRegistered: false,
      setToken: (token) => set({ token }),
      setUserId: (userId) => set({ userId }),
      setRegistered: (isRegistered) => set({ isRegistered }),
      logout: () => set({ token: null, userId: null, isRegistered: false }),
    }),
    { name: "nk_auth" }   // persists to localStorage automatically
  )
);

// src/store/interviewStore.ts
interface InterviewState {
  sessionId: string | null;
  language: string;
  isRecording: boolean;
  isComplete: boolean;
  setSession: (id: string, lang: string) => void;
  setRecording: (v: boolean) => void;
  setComplete: () => void;
  reset: () => void;
}
```

---

## 6. Caching Strategy

### 6.1 React Query (API cache)

| Query Key | staleTime | Cache-Control header |
|---|---|---|
| `["skills"]` | 1 hour | Public data — rarely changes |
| `["applications", userId]` | 30 sec | Changes on user action |
| `["application-status", appId]` | 10 sec | Polling during ML_PROCESSING |
| `["application-result", appId]` | 5 min | Final result — stable |
| `["register-status"]` | 2 min | — |

**SSE stream for ML_PROCESSING (production pattern):**

The backend exposes `GET /application/status-stream/{application_id}` as an
SSE endpoint.  The server pushes one event when ML finishes — zero repeated
HTTP calls from the client.  A `: heartbeat` comment arrives every 20 s to
keep proxy connections alive.

```typescript
// src/hooks/useApplicationStatus.ts
import { useEffect, useState } from "react";
import { fetchEventSource } from "@microsoft/fetch-event-source";
import { getToken } from "@/lib/token";

const TERMINAL = new Set(["READY", "SKILL_TRAINING", "MANUAL_VERIFICATION", "UNSKILLED", "FRAUD"]);

export function useApplicationStatus(appId: string) {
  const [status, setStatus] = useState<string>("ML_PROCESSING");

  useEffect(() => {
    if (!appId) return;
    const ctrl = new AbortController();

    fetchEventSource(
      `${process.env.NEXT_PUBLIC_API_BASE_URL}/application/status-stream/${appId}`,
      {
        headers: { Authorization: `Bearer ${getToken()}` },
        signal: ctrl.signal,
        onmessage(e) {
          // Ignore SSE heartbeat comments (they have no data)
          if (!e.data) return;
          const payload = JSON.parse(e.data) as { status: string };
          setStatus(payload.status);
          if (TERMINAL.has(payload.status)) ctrl.abort();  // done — disconnect
        },
        onerror() {
          // fetchEventSource retries automatically on transient errors
          // If SSE is unavailable, fall back to exponential backoff polling below
        },
      }
    );

    return () => ctrl.abort();
  }, [appId]);

  return status;
}
```

**Exponential backoff polling fallback** (for environments where SSE is blocked by a proxy):
```typescript
// Used only when SSE connection fails repeatedly
refetchInterval: (query) => {
  const status = query.state.data?.status;
  if (status !== "ML_PROCESSING") return false;
  const n = query.state.dataUpdateCount;
  return Math.min(5_000 * Math.pow(2, n - 1), 60_000);  // 5s → 10s → 20s … cap 60s
},
```

Install `@microsoft/fetch-event-source` (handles auth headers, auto-retry):
```bash
npm install @microsoft/fetch-event-source
```

### 6.2 Service Worker Cache (PWA)

See Section 7. Workbox caches:
- Static assets: `CacheFirst` with 30-day expiry
- API responses: `NetworkFirst` with 5-min cache fallback
- Offline page: precached

### 6.3 localStorage

| Key | Value | TTL |
|---|---|---|
| `nk_auth` | Zustand auth store (token, userId) | Until logout |
| `nk_lang` | User's selected language code | Permanent |
| `nk_upload_progress` | `{ upload_id, chunks_received }` | Until upload complete |

### 6.4 HTTP Cache Headers

Configure Nginx (see Section 20) to set:
- `/_next/static/*` → `Cache-Control: public, max-age=31536000, immutable`
- `/api/*` → `Cache-Control: no-store`
- `/*.html` → `Cache-Control: no-cache`

---

## 7. PWA Configuration

### 7.1 `public/manifest.json`

```json
{
  "name": "NammaKelsa — ನಮ್ಮ ಕೆಲಸ",
  "short_name": "NammaKelsa",
  "description": "ಕೌಶಲ ಪರೀಕ್ಷೆ ಮತ್ತು ಉದ್ಯೋಗ ಪ್ರಮಾಣೀಕರಣ",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#ffffff",
  "theme_color": "#1e40af",
  "orientation": "portrait",
  "icons": [
    { "src": "/icons/icon-192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "/icons/icon-512.png", "sizes": "512x512", "type": "image/png" },
    { "src": "/icons/icon-maskable.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable" }
  ],
  "categories": ["productivity", "business"],
  "lang": "kn"
}
```

### 7.2 `next.config.js`

```javascript
const withPWA = require("next-pwa")({
  dest: "public",
  register: true,
  skipWaiting: true,
  disable: process.env.NODE_ENV === "development",
  runtimeCaching: [
    {
      urlPattern: /^https:\/\/api\.nammakelsa\.in\/.*$/,
      handler: "NetworkFirst",
      options: {
        cacheName: "api-cache",
        expiration: { maxAgeSeconds: 300, maxEntries: 50 },
        networkTimeoutSeconds: 5,
      },
    },
    {
      urlPattern: /\.(?:png|jpg|jpeg|svg|gif|webp)$/,
      handler: "CacheFirst",
      options: {
        cacheName: "image-cache",
        expiration: { maxAgeSeconds: 86400 * 30 },
      },
    },
    {
      urlPattern: /\/_next\/static\/.*/,
      handler: "CacheFirst",
      options: { cacheName: "next-static" },
    },
  ],
});

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 86400,
  },
  experimental: {
    optimizePackageImports: ["lucide-react", "@radix-ui/react-icons"],
  },
};

module.exports = withPWA(nextConfig);
```

### 7.3 Install Prompt (`src/components/pwa/InstallPrompt.tsx`)

Show a bottom sheet "Install App" prompt after 3 page visits. Store visit count in localStorage. Use the `beforeinstallprompt` event. Only show on Android (iOS uses Safari "Add to Home Screen").

---

## 8. Multi-language (i18n)

### 8.1 Setup — `next-intl`

```
npm install next-intl
```

**Supported locales:** `kn` (default), `hi`, `en`, `te`, `ta`

`src/middleware.ts`:
```typescript
import createMiddleware from "next-intl/middleware";

export default createMiddleware({
  locales: ["kn", "hi", "en", "te", "ta"],
  defaultLocale: "kn",
  localeDetection: false,   // user always picks language explicitly
});

export const config = { matcher: ["/((?!api|_next|.*\\..*).*)"] };
```

### 8.2 Message Files

`messages/kn.json` (example):
```json
{
  "home": {
    "title": "ನಮ್ಮ ಕೆಲಸ",
    "tagline": "ನಿಮ್ಮ ಕೌಶಲ ತೋರಿಸಿ, ಕೆಲಸ ಪಡೆಯಿರಿ",
    "start": "ಪ್ರಾರಂಭಿಸಿ",
    "govt_label": "ಕರ್ನಾಟಕ ಸರ್ಕಾರ"
  },
  "tour": {
    "choose_language": "ನಿಮ್ಮ ಭಾಷೆ ಆರಿಸಿ",
    "skip": "ಆಡಿಯೋ ಬಿಡಿ",
    "more_languages": "ಇತರ ಭಾಷೆಗಳು"
  },
  "auth": {
    "phone_label": "ಮೊಬೈಲ್ ನಂಬರ್",
    "otp_label": "OTP ಸಂಖ್ಯೆ",
    "send_otp": "OTP ಕಳುಹಿಸಿ",
    "verify": "ಪರಿಶೀಲಿಸಿ"
  },
  "skills": {
    "choose": "ನಿಮ್ಮ ಕೌಶಲ ಆರಿಸಿ",
    "electrician": "ಎಲೆಕ್ಟ್ರಿಷಿಯನ್",
    "plumber": "ಪ್ಲಂಬರ್",
    "welder": "ವೆಲ್ಡರ್",
    "carpenter": "ಕಾರ್ಪೆಂಟರ್",
    "mason": "ಮೇಸನ್",
    "labour": "ಕಾರ್ಮಿಕ"
  },
  "interview": {
    "ready": "ಸಂದರ್ಶನಕ್ಕೆ ಸಿದ್ಧರಾಗಿ",
    "speaking": "ಮಾತನಾಡುತ್ತಿದ್ದಾರೆ...",
    "listening": "ಕೇಳುತ್ತಿದ್ದಾರೆ...",
    "complete": "ಸಂದರ್ಶನ ಮುಗಿದಿದೆ"
  },
  "result": {
    "READY": "ನೀವು ಆಯ್ಕೆಯಾಗಿದ್ದೀರಿ!",
    "SKILL_TRAINING": "ತರಬೇತಿ ಅಗತ್ಯವಿದೆ",
    "UNSKILLED": "ಮತ್ತಷ್ಟು ಪ್ರಯತ್ನಿಸಿ",
    "FRAUD": "ಖಾತೆ ಅಮಾನ್ಯ"
  }
}
```

Replicate all keys for `hi.json`, `en.json`, `te.json`, `ta.json`.

### 8.3 Language Picker

`src/components/common/LanguagePicker.tsx`:
- Always visible on Login page and in the top bar
- Shows native-script labels: ಕನ್ನಡ / हिंदी / English / తెలుగు / தமிழ்
- Persists to `localStorage` key `nk_lang` and redirects to `/{locale}/...`
- Large tap targets (min 48×48px) for touch accessibility

---

## 9. UX Design for Rural Workers

**Core principles:** Maximum 3 taps to reach any primary action. No jargon. Use icons + text always (not text alone). Never assume literacy — supplement text with visual cues.

### 9.1 Visual Language

- **Colors:** Blue primary (#1e40af), Green success (#16a34a), Red error (#dc2626), Yellow warning (#d97706)
- **Typography:** Noto Sans Kannada + Noto Sans (Google Fonts, subset only)
- **Font sizes:** Body 16px minimum, headings 20–28px — no smaller than 14px anywhere
- **Touch targets:** Minimum 48×48px for all interactive elements (WCAG AA)
- **Contrast:** All text ≥ 4.5:1 contrast ratio against background

### 9.2 Skeleton Screens

Every data-dependent screen shows a skeleton loader (gray pulsing blocks) while loading — never show an empty white screen or spinner alone.

```typescript
// Use in React Query:
if (isLoading) return <SkeletonCard lines={4} />;
```

### 9.3 Step Indicators

Show a numbered progress bar on every multi-step flow:
```
[1] ಫೋನ್ → [2] Face → [3] Aadhaar → [4] Skill → [5] Documents → [6] Interview
```
Current step highlighted; past steps shown with checkmark.

### 9.4 Voice Guidance Cues

On the interview page, use large animated icons:
- Microphone pulsing green = recording
- Speaker pulsing blue = bot speaking
- Pause icon gray = processing

### 9.5 Error Messages

Always in the user's language. Never show raw error codes. Use:
```typescript
const errorMessages: Record<string, string> = {
  "401": t("errors.session_expired"),
  "400": t("errors.bad_input"),
  "409": t("errors.already_done"),
  "network": t("errors.no_internet"),
};
```

### 9.6 Offline Banner

Show a prominent yellow banner "ಇಂಟರ್ನೆಟ್ ಸಂಪರ್ಕ ಇಲ್ಲ" when offline. Disable submit buttons. Show cached data with a "Last updated: X min ago" label.

### 9.7 First-Time Audio Tour

Triggered once on first visit after the user selects a language.  Uses the **browser's built-in Web Speech Synthesis API** — no external library or API key needed, works offline after the first load.

#### Why built-in synthesis (not SarvamAI TTS)?

- Zero network calls — tour plays even on 2G before login
- No API cost for a scripted walkthrough
- Available on all modern Android browsers (Chrome, Samsung Internet) — the primary device type for this app
- Voice quality is sufficient for short instructional audio

#### Implementation (`src/components/common/AudioTour.tsx`)

```typescript
"use client";

import { useEffect, useRef } from "react";

// Scripted tour steps — one sentence per screen action
// Keep sentences short: Speech Synthesis sounds best at 1–2 clauses
const TOUR_STEPS: Record<string, string[]> = {
  kn: [
    "ನಮಸ್ಕಾರ! NammaKelsa ಗೆ ಸ್ವಾಗತ.",
    "ಇದು ಕರ್ನಾಟಕ ಸರ್ಕಾರದ ಕೌಶಲ ಪರೀಕ್ಷಾ ಅಪ್ಲಿಕೇಶನ್.",
    "ಮೊದಲು ನಿಮ್ಮ ಮೊಬೈಲ್ ನಂಬರ್ ನಮೂದಿಸಿ OTP ಪಡೆಯಿರಿ.",
    "ನಂತರ ನಿಮ್ಮ ಮುಖ ಮತ್ತು ಆಧಾರ್ ಸಂಖ್ಯೆ ನೋಂದಾಯಿಸಿ.",
    "ನಿಮ್ಮ ಕೌಶಲ ಆರಿಸಿ ಮತ್ತು ಸಂದರ್ಶನ ನೀಡಿ.",
    "ಫಲಿತಾಂಶ ಕೆಲವು ನಿಮಿಷಗಳಲ್ಲಿ ಬರುತ್ತದೆ. ಶುಭಕಾಮನೆಗಳು!",
  ],
  hi: [
    "नमस्ते! NammaKelsa में आपका स्वागत है।",
    "यह कर्नाटक सरकार का कौशल परीक्षण ऐप है।",
    "पहले अपना मोबाइल नंबर डालें और OTP प्राप्त करें।",
    "फिर अपना चेहरा और आधार नंबर दर्ज करें।",
    "अपना कौशल चुनें और इंटरव्यू दें।",
    "कुछ मिनटों में परिणाम आ जाएगा। शुभकामनाएं!",
  ],
  en: [
    "Welcome to NammaKelsa!",
    "This is Karnataka Government's skill verification app.",
    "First, enter your mobile number to receive an OTP.",
    "Then register your face and Aadhaar number.",
    "Choose your skill and give the interview.",
    "Your result will arrive in a few minutes. Good luck!",
  ],
  te: [
    "నమస్కారం! NammaKelsa కి స్వాగతం.",
    "ఇది కర్ణాటక ప్రభుత్వ నైపుణ్య పరీక్షా యాప్.",
    "మొదట మీ మొబైల్ నంబర్ నమోదు చేసి OTP పొందండి.",
    "తర్వాత మీ ముఖం మరియు ఆధార్ నంబర్ నమోదు చేయండి.",
    "మీ నైపుణ్యాన్ని ఎంచుకుని ఇంటర్వ్యూ ఇవ్వండి.",
    "కొద్ది నిమిషాల్లో ఫలితం వస్తుంది. శుభాకాంక్షలు!",
  ],
  ta: [
    "வணக்கம்! NammaKelsa க்கு வரவேற்கிறோம்.",
    "இது கர்நாடக அரசின் திறன் சோதனை பயன்பாடு.",
    "முதலில் உங்கள் மொபைல் எண் உள்ளிட்டு OTP பெறுங்கள்.",
    "பிறகு உங்கள் முகம் மற்றும் ஆதார் எண் பதிவு செய்யுங்கள்.",
    "உங்கள் திறனைத் தேர்ந்தெடுத்து நேர்காணல் கொடுங்கள்.",
    "சில நிமிடங்களில் முடிவு வரும். வாழ்த்துக்கள்!",
  ],
};

// BCP-47 lang tag for SpeechSynthesisUtterance
const SPEECH_LANG: Record<string, string> = {
  kn: "kn-IN", hi: "hi-IN", en: "en-IN", te: "te-IN", ta: "ta-IN",
};

export function useAudioTour(language: string) {
  const cancelRef = useRef(false);

  const play = () => {
    if (!("speechSynthesis" in window)) return;
    cancelRef.current = false;

    const steps = TOUR_STEPS[language] ?? TOUR_STEPS["kn"];
    const lang  = SPEECH_LANG[language] ?? "kn-IN";

    // Chain utterances — each starts after the previous ends
    const speak = (index: number) => {
      if (cancelRef.current || index >= steps.length) return;
      const utter = new SpeechSynthesisUtterance(steps[index]);
      utter.lang = lang;
      utter.rate = 0.9;   // slightly slower — clearer for first-time users
      utter.onend = () => speak(index + 1);
      window.speechSynthesis.speak(utter);
    };

    speak(0);
  };

  const cancel = () => {
    cancelRef.current = true;
    window.speechSynthesis.cancel();
  };

  return { play, cancel };
}
```

#### Usage in `LanguageSelectModal`

```typescript
const { play, cancel } = useAudioTour(selectedLang);

// After user taps a language button:
onLanguageSelect(lang: string) {
  localStorage.setItem("nk_lang", lang);
  play();                          // start tour
  router.push(`/${lang}/login`);   // navigate while tour plays in background
}

// Tour plays across the login page — it finishes naturally in ~20 seconds
// User can tap a "Skip Tour" button to cancel()
```

#### First-visit detection

```typescript
// In src/app/[locale]/page.tsx
const isFirstVisit = typeof window !== "undefined"
  && localStorage.getItem("nk_lang") === null;

// Show <LanguageSelectModal> as a full-screen bottom sheet if isFirstVisit
// After language is saved, modal never shows again
```

#### Notes
- `speechSynthesis.cancel()` must be called when the component unmounts (page change)
- On iOS Safari, speech synthesis requires a user gesture to start — the language-select tap satisfies this
- If no `kn-IN` voice is installed on the device, the browser falls back to the default voice with the correct text — still better than silence
- Do not auto-play without a user tap (browser policy blocks it)

---

## 10. Page & Component Tree

### 10.1 Routing Flow

```
/ → detect language → /kn/
  → first-time visitor? (no nk_lang in localStorage)
      → show LanguageSelectModal (kn / hi / en) with audio tour
      → user picks language → save nk_lang → /[locale]/
  → if no token → /[locale]/login
  → if token but not registered → /[locale]/register/face
  → if registered, no skill → /[locale]/skills
  → if application active → /[locale]/dashboard
```

### 10.2 Page Descriptions

**`/[locale]/page.tsx` (Landing)**

Header (sticky, full-width):
- Left: Karnataka state emblem (`/public/karnataka-emblem.png`) + text "ಕರ್ನಾಟಕ ಸರ್ಕಾರ" (Karnataka Government)
- Right: NammaKelsa wordmark

Hero section:
- Large NammaKelsa logo (SVG, cached)
- Tagline in locale: "ನಿಮ್ಮ ಕೌಶಲ ತೋರಿಸಿ, ಕೆಲಸ ಪಡೆಯಿರಿ" (Show your skill, get work)
- "ಪ್ರಾರಂಭಿಸಿ" (Start) CTA button — large, 56px tall, full-width
- Small "ಯಾವ ಭಾಷೆ?" language picker below the CTA

First-time visitor flow (checked via `localStorage.getItem("nk_lang") === null`):
- Show `<LanguageSelectModal>` as a bottom sheet before anything else
- Three large buttons: ಕನ್ನಡ / हिंदी / English (te / ta available via "More" link)
- On language select: save `nk_lang`, start audio tour, then redirect to login

**`KarnatakaHeader` component** (used on landing page and all public pages):
```tsx
// Sticky top bar matching GoK branding guidelines
<header className="flex items-center justify-between px-4 py-2 bg-[#003087] text-white">
  <div className="flex items-center gap-2">
    {/* Karnataka state emblem — download from https://seals.karnataka.gov.in */}
    <Image src="/karnataka-emblem.png" alt="Karnataka Emblem" width={40} height={40} />
    <span className="text-sm font-semibold leading-tight">
      ಕರ್ನಾಟಕ ಸರ್ಕಾರ<br/>
      <span className="text-xs font-normal">Government of Karnataka</span>
    </span>
  </div>
  <Image src="/nammakelsa-wordmark.svg" alt="NammaKelsa" width={100} height={32} />
</header>
```

**Assets required in `public/`:**
- `karnataka-emblem.png` — Karnataka state emblem (official GoK asset)
- `nammakelsa-wordmark.svg` — NammaKelsa logo SVG
- `og-image.jpg` — 1200×630 Open Graph image for social sharing

**`/[locale]/(auth)/login/page.tsx`**
- Phone number input with `+91` prefix locked
- `inputmode="tel"` for numeric keyboard on mobile
- Submit → `authAdapter.sendOtp()`

**`/[locale]/(auth)/verify/page.tsx`**
- 6-box OTP input (auto-advance on each digit)
- Resend OTP countdown (60 seconds)
- On success: store token, decode userId from JWT, redirect to `/register/face` or `/skills`

**`/[locale]/(onboarding)/register/face/page.tsx`**
- Camera preview using `getUserMedia({ video: { facingMode: "user" } })`
- Capture button → `canvas.toBlob()` → `registrationAdapter.registerFace(blob)`
- Show face crop overlay to guide positioning

**`/[locale]/(onboarding)/register/aadhaar/page.tsx`**
- Aadhaar number input (12 digits, `inputmode="numeric"`)
- Mask display: `XXXX-XXXX-1234`
- Submit → `registrationAdapter.registerAadhaar()`

**`/[locale]/skills/page.tsx`**
- Grid of 6 skill cards with icon + name
- Each card shows description in locale
- On select → `skillsAdapter.chooseSkill()` → redirect to `/documents/degree`

**`/[locale]/documents/degree/page.tsx`**
- File picker (camera or gallery) for degree certificate image
- Preview + confirm
- Upload → `documentsAdapter.uploadDegree()`
- "Skip" option (has_degree defaults false)

**`/[locale]/documents/workexp/page.tsx`**
- Video recorder (max 3 min) or file picker
- Chunked upload progress bar (see Section 12)
- Poll `/documents/workexp/status/{upload_id}` until `complete: true`

**`/[locale]/interview/start/page.tsx`**
- Show: skill name, interviewer avatar, language selected
- Microphone permission request
- Camera permission request
- "Start Interview" → `interviewAdapter.startInterview()` → redirect to `/interview/room/{sessionId}`

**`/[locale]/interview/room/[sessionId]/page.tsx`**
- Full-screen interview UI (see Section 11)
- Large animated mic icon
- Transcript display (last 2–3 exchanges)
- Timer showing elapsed time
- On complete → redirect to `/interview/complete`

**`/[locale]/interview/complete/page.tsx`**
- "ಸಂದರ್ಶನ ಮುಗಿದಿದೆ — ಫಲಿತಾಂಶ ಸ್ವಲ್ಪ ಸಮಯದಲ್ಲಿ ಬರುತ್ತದೆ"
- Show expected wait time (ML takes ~2–5 min)
- Auto-poll `/application/status/{appId}` every 10 seconds
- Redirect to `/result/{appId}` when status changes from ML_PROCESSING

**`/[locale]/result/[applicationId]/page.tsx`**
- Large colored card with verdict (READY = green, UNSKILLED = orange)
- Score breakdown (composite, domain, communication)
- Shareable result (native Web Share API)
- "ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ" (Try Again) if attempts remaining

**`/[locale]/admin/page.tsx`** (admin only, JWT role check)
- Candidates table with filters (skill, status)
- Pagination
- Link to candidate detail

---

## 11. WebSocket Interview Streams

### 11.1 Architecture

Two simultaneous WebSocket connections:
1. **Audio WS** (`/interview/ws/{sessionId}`) — bidirectional: send PCM → receive WAV
2. **Video WS** (`/interview/video-ws/{sessionId}`) — send-only: JPEG frames

### 11.2 Audio Pipeline

```typescript
// src/components/interview/AudioRecorder.tsx

const SAMPLE_RATE = 16000;
const CHUNK_MS = 250;  // send 250ms chunks

async function startAudioStream(sessionId: string) {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const context = new AudioContext({ sampleRate: SAMPLE_RATE });
  const source = context.createMediaStreamSource(stream);
  const processor = context.createScriptProcessor(4096, 1, 1);

  const ws = new WebSocket(`${WS_BASE}/interview/ws/${sessionId}`);
  ws.binaryType = "arraybuffer";

  processor.onaudioprocess = (e) => {
    if (ws.readyState !== WebSocket.OPEN) return;
    const float32 = e.inputBuffer.getChannelData(0);
    // Convert Float32 → Int16 PCM
    const int16 = new Int16Array(float32.length);
    for (let i = 0; i < float32.length; i++) {
      int16[i] = Math.max(-32768, Math.min(32767, float32[i] * 32768));
    }
    ws.send(int16.buffer);
  };

  source.connect(processor);
  processor.connect(context.destination);

  // Receive TTS audio back
  ws.onmessage = async (event) => {
    if (event.data instanceof ArrayBuffer) {
      // WAV bytes → play via AudioContext
      const decoded = await context.decodeAudioData(event.data);
      const bufSource = context.createBufferSource();
      bufSource.buffer = decoded;
      bufSource.connect(context.destination);
      bufSource.start();
    } else {
      // Text fallback — display in transcript
      const msg = JSON.parse(event.data);
      if (msg.type === "text") appendTranscript("assistant", msg.content);
    }
  };

  return { ws, context, processor, source, stream };
}
```

### 11.3 Video Stream

```typescript
// Send JPEG frames at 2fps (low bandwidth)

async function startVideoStream(sessionId: string, videoElement: HTMLVideoElement) {
  const canvas = document.createElement("canvas");
  canvas.width = 320; canvas.height = 240;  // low res for bandwidth
  const ctx = canvas.getContext("2d")!;

  const ws = new WebSocket(`${WS_BASE}/interview/video-ws/${sessionId}`);

  const interval = setInterval(() => {
    if (ws.readyState !== WebSocket.OPEN) return;
    ctx.drawImage(videoElement, 0, 0, 320, 240);
    canvas.toBlob((blob) => {
      if (blob) blob.arrayBuffer().then(buf => ws.send(buf));
    }, "image/jpeg", 0.7);  // 70% quality
  }, 500);  // 2fps

  return { ws, interval };
}
```

### 11.4 Cleanup on Interview End

```typescript
async function endInterview(sessionId: string, cleanup: () => void) {
  // 1. Stop recording
  cleanup();
  // 2. POST to end endpoint
  await interviewAdapter.endInterview(sessionId);
  // 3. Navigate away
  router.push(`/interview/complete`);
}
```

### 11.5 WebSocket URL Configuration

```typescript
// src/lib/constants.ts
export const WS_BASE = process.env.NEXT_PUBLIC_WS_BASE_URL ?? "ws://localhost:8001";
// Production: wss://api.nammakelsa.in
```

---

## 12. Chunked Video Upload

Work experience videos can be large (up to ~100MB for 3-minute clips). Use the backend's resumable chunked upload API.

### 12.1 Implementation (`src/components/documents/ChunkedVideoUpload.tsx`)

```typescript
const CHUNK_SIZE = 65536;  // 64KB — matches backend

async function uploadVideoInChunks(
  file: File,
  applicationId: string,
  onProgress: (pct: number) => void,
): Promise<void> {
  const totalChunks = Math.ceil(file.size / CHUNK_SIZE);

  // Step 1: Init upload
  const { upload_id } = await documentsAdapter.initWorkexpUpload({
    application_id: applicationId,
    filename: file.name,
    total_size: file.size,
    total_chunks: totalChunks,
  });

  // Persist upload_id for resume on reconnect
  localStorage.setItem("nk_upload_progress", JSON.stringify({
    upload_id, chunks_received: 0, total_chunks: totalChunks
  }));

  // Step 2: Send chunks
  for (let i = 0; i < totalChunks; i++) {
    const start = i * CHUNK_SIZE;
    const end = Math.min(start + CHUNK_SIZE, file.size);
    const chunk = file.slice(start, end);
    const isLast = i === totalChunks - 1;

    const fd = new FormData();
    fd.append("upload_id", upload_id);
    fd.append("chunk_index", String(i));
    fd.append("is_last", String(isLast));
    fd.append("chunk", chunk);

    await documentsAdapter.uploadChunk(fd);
    onProgress(Math.round(((i + 1) / totalChunks) * 100));
  }

  localStorage.removeItem("nk_upload_progress");
}
```

### 12.2 Resume on Reconnect

On page load, check `localStorage` for `nk_upload_progress`. If found, call `GET /documents/workexp/status/{upload_id}` to get `chunks_received`, then resume from that chunk index.

### 12.3 Progress UI

Show a circular progress indicator with percentage. Display estimated time remaining based on average chunk upload speed. For 2G connections (~50KB/s), a 10MB video takes ~3 minutes — show this to the user.

---

## 13. File Download Handling

Result certificates and reports can be downloaded. Use the native `<a download>` approach with Blob URLs:

```typescript
async function downloadResult(applicationId: string) {
  const verdict = await applicationAdapter.getResult(applicationId);
  const content = formatResultAsPDF(verdict);  // or JSON export
  const blob = new Blob([content], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `result_${applicationId}.pdf`;
  a.click();
  URL.revokeObjectURL(url);
}
```

For image downloads (degree certificate preview):
```typescript
// Stream from backend via fetch with auth header (not direct <img src>)
const response = await apiClient.get(`/documents/file/${docId}`, {
  responseType: "blob"
});
```

**Note:** Web Share API (`navigator.share`) should be tried first on mobile — it opens the native share sheet and is more natural for rural users.

---

## 14. SEO & Low-Bandwidth Optimization

### 14.1 SEO (`src/app/[locale]/layout.tsx`)

```typescript
export const metadata: Metadata = {
  title: { default: "NammaKelsa — ನಮ್ಮ ಕೆಲಸ", template: "%s | NammaKelsa" },
  description: "ಕೌಶಲ ಪರೀಕ್ಷೆ ಮತ್ತು ಉದ್ಯೋಗ ಪ್ರಮಾಣೀಕರಣ — Skill verification for workers in Karnataka",
  keywords: ["ಕೆಲಸ", "ಉದ್ಯೋಗ", "electrician", "plumber", "Karnataka"],
  openGraph: {
    title: "NammaKelsa",
    description: "Skill verification platform for workers",
    images: ["/og-image.jpg"],
    locale: "kn_IN",
  },
  robots: { index: true, follow: true },
  manifest: "/manifest.json",
  themeColor: "#1e40af",
  viewport: "width=device-width, initial-scale=1, maximum-scale=5",
};
```

**`public/robots.txt`:**
```
User-agent: *
Allow: /
Disallow: /admin/
Sitemap: https://nammakelsa.in/sitemap.xml
```

**`src/app/sitemap.ts`:**
```typescript
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: "https://nammakelsa.in/kn", changeFrequency: "monthly", priority: 1 },
    { url: "https://nammakelsa.in/hi", changeFrequency: "monthly", priority: 0.9 },
    { url: "https://nammakelsa.in/en", changeFrequency: "monthly", priority: 0.8 },
  ];
}
```

### 14.2 Low-Bandwidth Optimizations

**Image optimization:**
- Use `next/image` for all images — serves WebP/AVIF automatically
- All candidate-uploaded images are never displayed directly; only thumbnails
- Blur placeholder via `placeholder="blur"` for above-fold images

**Bundle size:**
- Use `next/dynamic` with `{ ssr: false }` for heavy components (interview room, camera)
- Code-split admin routes (they load only for admin users)

**Font loading:**
- Noto Sans Kannada subset: only include Unicode range U+0C80–U+0CFF (Kannada block)
- Use `font-display: swap`
- Preload only the default locale font

**Lazy loading:**
- Images below fold: `loading="lazy"` (default in `next/image`)
- Admin tables: virtual scroll (react-window) for lists > 100 items

**Connection-aware loading:**
```typescript
// Reduce video FPS on slow connections
const connection = (navigator as any).connection;
const fps = connection?.effectiveType === "2g" ? 1 : 2;
```

---

## 15. Responsive Design System

### 15.1 Breakpoints (Tailwind defaults)

| Prefix | Width | Device |
|---|---|---|
| (none) | < 640px | Mobile (primary target — all UI built here first) |
| `sm:` | ≥ 640px | Large phones / small tablets |
| `md:` | ≥ 768px | Tablets |
| `lg:` | ≥ 1024px | Desktops (admin portal) |

### 15.2 Mobile Layout

- Single column, full-width cards
- Bottom navigation bar (5 icons max): Home, Skills, Documents, Interview, Profile
- Top bar: NammaKelsa logo + language picker + optional back button
- No horizontal scrolling anywhere

### 15.3 Component Sizing Rules

```typescript
// Button
<Button className="w-full h-14 text-lg font-semibold" />  // full-width, 56px tall

// Input
<Input className="h-14 text-base px-4" />  // same height, clear touch target

// Card
<Card className="p-4 rounded-2xl shadow-sm" />  // generous padding, soft radius

// BottomNav icon
<NavIcon className="w-6 h-6" />  // 24px icon + 48px tappable area via padding
```

---

## 16. Authentication Flow

### Citizen login (`/login/citizen`)
```
User opens /login/citizen
  → enter phone (+91XXXXXXXXXX)
  → POST /auth/send-otp
  → enter 6-digit OTP
  → POST /auth/verify-otp
  → store token in localStorage (nk_token), role = "user"
  → if !face_registered: /register/face
  → if !is_registered:   /register/aadhaar
  → else:                /dashboard
```

### Officer login (`/login/officer`)
```
User opens /login/officer
  → enter phone
  → POST /admin/auth/send-otp  (OTP sent only if phone is in admin_users table)
  → enter 6-digit OTP
  → POST /admin/auth/verify-otp
  → role must be "officer" (else show access denied)
  → store token (nk_token), role (nk_role = "officer"), name (nk_name)
  → redirect to /officer/dashboard
```

### Admin login (`/login/admin`)
```
User opens /login/admin
  → enter phone
  → POST /admin/auth/send-otp
  → enter 6-digit OTP
  → POST /admin/auth/verify-otp
  → role must be "super_admin" (else show access denied)
  → store token (nk_token), role (nk_role = "super_admin"), name (nk_name)
  → redirect to /admin/dashboard
```

### Landing page (`/`)
Three role cards link to the three login pages:
- Citizen / Worker → `/login/citizen`
- Field Officer     → `/login/officer`
- Administrator    → `/login/admin`

**JWT decoding (no library needed):**
```typescript
function decodeToken(token: string): { sub: string; exp: number } {
  const payload = token.split(".")[1];
  return JSON.parse(atob(payload));
}
```

**Token expiry check:**
```typescript
function isTokenExpired(token: string): boolean {
  const { exp } = decodeToken(token);
  return Date.now() / 1000 > exp;
}
```

---

## 17. Application Flow (Full User Journey)

```
1. Login (OTP)
2. Register Face (camera selfie)
3. Register Aadhaar (12-digit number)
4. Choose Skill (from 6 options)
   → POST /skills/choose → get application_id
5. Upload Degree (optional, camera or file)
   → POST /documents/degree
6. Upload Work Experience Video (optional, chunked)
   → POST /documents/workexp/init → /chunk (N times)
7. Start Interview
   → POST /interview/start?application_id=X&language=kn
   → WebSocket audio + video
   → POST /interview/end/{session_id}
8. Wait for ML (polling /application/status)
   status: ML_PROCESSING → READY/UNSKILLED/etc.
9. View Result
   → GET /application/result/{application_id}
```

**Application status state machine:**
```
DOCUMENTS_PENDING → INTERVIEW_PENDING → INTERVIEW_DONE → ML_PROCESSING
                                                        → READY
                                                        → SKILL_TRAINING
                                                        → MANUAL_VERIFICATION
                                                        → UNSKILLED
                                                        → FRAUD
```

Each status maps to a UI state:
- `DOCUMENTS_PENDING`: show document upload CTAs
- `INTERVIEW_PENDING`: show interview start CTA
- `INTERVIEW_DONE` / `ML_PROCESSING`: show loading/waiting screen
- `READY`: green success card
- `SKILL_TRAINING`: yellow improvement card
- `UNSKILLED` / `MANUAL_VERIFICATION`: orange card with retry option
- `FRAUD`: red card, account locked

---

## 18. Error Handling

### 18.1 Global Error Boundary

Wrap `<AppShell>` in a React Error Boundary that catches render errors and shows a friendly "ಏನೋ ತಪ್ಪಾಗಿದೆ" (Something went wrong) screen with a Retry button.

### 18.2 API Error Handling in Adapters

All adapters should throw structured errors:
```typescript
class ApiError extends Error {
  constructor(public status: number, public detail: string) {
    super(detail);
  }
}

// In adapter:
client.interceptors.response.use(undefined, (err) => {
  throw new ApiError(
    err.response?.status ?? 0,
    err.response?.data?.detail ?? "Network error"
  );
});
```

### 18.3 Toast Notifications

Use Sonner for all toast messages:
```typescript
import { toast } from "sonner";

// Success
toast.success(t("auth.otp_sent"));

// Error (user-friendly, never show stack traces)
toast.error(t("errors.network"));

// Loading (chunked upload)
const id = toast.loading(t("upload.uploading"));
toast.dismiss(id);
toast.success(t("upload.complete"));
```

---

## 19. Environment Variables

`.env.local` (frontend):
```bash
# Backend API
NEXT_PUBLIC_API_BASE_URL=http://localhost:8001
NEXT_PUBLIC_WS_BASE_URL=ws://localhost:8001

# App config
NEXT_PUBLIC_APP_NAME=NammaKelsa
NEXT_PUBLIC_DEFAULT_LOCALE=kn

# Feature flags
NEXT_PUBLIC_ADMIN_ENABLED=true
```

**Production `.env.production`:**
```bash
NEXT_PUBLIC_API_BASE_URL=https://api.nammakelsa.in
NEXT_PUBLIC_WS_BASE_URL=wss://api.nammakelsa.in
```

---

## 20. Production Deployment

### 20.1 `Dockerfile` (frontend)

```dockerfile
FROM node:20-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --only=production

FROM node:20-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED 1
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV production
ENV NEXT_TELEMETRY_DISABLED 1
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
USER nextjs
EXPOSE 3000
ENV PORT 3000
CMD ["node", "server.js"]
```

### 20.2 `docker-compose.yml` addition

Add to the existing `D:/learning/nammafinal/docker-compose.yml`:
```yaml
  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    ports:
      - "3000:3000"
    environment:
      NEXT_PUBLIC_API_BASE_URL: http://backend:8001
      NEXT_PUBLIC_WS_BASE_URL: ws://backend:8001
    depends_on:
      - backend
    restart: unless-stopped
    networks:
      - namma-net
```

### 20.3 Nginx Configuration

```nginx
server {
    listen 80;
    server_name nammakelsa.in www.nammakelsa.in;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl http2;
    server_name nammakelsa.in www.nammakelsa.in;

    ssl_certificate /etc/letsencrypt/live/nammakelsa.in/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/nammakelsa.in/privkey.pem;

    # Frontend
    location / {
        proxy_pass http://frontend:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    # Backend API
    location /api/ {
        proxy_pass http://backend:8001/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        add_header Cache-Control "no-store";
    }

    # WebSocket upgrade
    location ~ ^/(interview)/ {
        proxy_pass http://backend:8001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_read_timeout 3600s;
    }

    # Static assets — long cache
    location /_next/static/ {
        proxy_pass http://frontend:3000;
        add_header Cache-Control "public, max-age=31536000, immutable";
    }

    # PWA assets
    location ~* \.(webmanifest|json)$ {
        proxy_pass http://frontend:3000;
        add_header Cache-Control "public, max-age=86400";
    }
}
```

### 20.4 `next.config.js` — production `output`

```javascript
const nextConfig = {
  output: "standalone",   // enables minimal Docker image via server.js
  // ... rest of config
};
```

### 20.5 Build & Run Commands

```bash
# Development
cd frontend
npm install
npm run dev       # http://localhost:3000

# Production build test
npm run build
npm run start

# Docker
docker compose up frontend --build
```

### 20.6 SSL Certificate

Use Let's Encrypt with Certbot:
```bash
certbot certonly --nginx -d nammakelsa.in -d www.nammakelsa.in
```

### 20.7 Health Check

Add to Docker Compose:
```yaml
healthcheck:
  test: ["CMD", "curl", "-f", "http://localhost:3000/api/health"]
  interval: 30s
  timeout: 10s
  retries: 3
```

Create `src/app/api/health/route.ts`:
```typescript
export async function GET() {
  return Response.json({ status: "ok", timestamp: new Date().toISOString() });
}
```

---

## Appendix: Quick Reference

### Backend Ports
| Service | Port |
|---|---|
| Backend (FastAPI) | 8001 |
| ML Service (FastAPI) | 8000 |
| Redpanda (Kafka) external | 19092 |
| PostgreSQL backend | 5432 |
| PostgreSQL ML | 5433 |
| Redis | 6379 |

### Kafka Topics
| Topic | Direction |
|---|---|
| `candidate.workexp.video` | Backend → ML |
| `candidate.interview.audio` | Backend → ML |
| `candidate.interview.video` | Backend → ML |
| `candidate.meta` | Backend → ML (triggers pipeline, sent LAST) |

### Auth Header
All authenticated endpoints require: `Authorization: Bearer <jwt_token>`

### Skill Names (exact strings used in backend)
`electrician`, `plumber`, `welder`, `carpenter`, `mason`, `labour`

### Document Types (exact strings in DB)
`DEGREE`, `WORKEXP_VIDEO`

### Language Codes
`kn` (Kannada, default), `hi` (Hindi), `en` (English), `te` (Telugu), `ta` (Tamil)
