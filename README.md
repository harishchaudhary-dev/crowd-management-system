# Crowd Management System

A web dashboard for monitoring live crowd occupancy, footfall, dwell time and visitor demographics, with a
paginated audit log of individual entry/exit events. Built as a frontend that consumes a backend-provided REST
API and a Socket.IO feed.

**Stack:** React 18 · TypeScript · Vite · React Router · TanStack Query · Axios · Recharts · Socket.IO client

## Features

| Screen | What it does |
|---|---|
| **Login** | Email / login ID and password (masked, with visibility toggle). Inline error on failure, redirect to dashboard on success. |

Log in with any email and password, for example test@test.com and 123456

| **Overview dashboard** | Live occupancy, today's footfall and average dwell time, each compared with the same window yesterday. Occupancy timeline, male/female timeline, gender-split donut, live alert feed. |
| **Crowd Entries** | Paginated visit-level records: visitor, gender, entry time, exit time, dwell time. Visitors still on site are flagged "Inside". |

Also: light/dark theme, skeleton loading states, per-widget error states with retry, and keyboard-accessible controls.

## Getting started

**Prerequisites:** Node.js 18+ and npm.

```bash
git clone <repository-url>
cd crowd-management-system
npm install
cp .env.example .env          # Windows PowerShell: Copy-Item .env.example .env
npm run dev                   # http://localhost:5173
```

### Sign-in (staging test accounts)

| Login ID | Password |
|---|---|
| `test@test.com` | `1234567890` |
| `dummy@example.com` | `1234567890` |

These are shared staging test accounts supplied with the assessment brief. API docs (Swagger):
https://hiring-dev.internal.kloudspot.com/api-docs/

### Running without backend access (mock mode)

If the hosted backend is unreachable or you have no credentials, run the bundled mock API instead. It accepts
any non-empty email and password.

```bash
npm run mock        # terminal 1: mock API + Socket.IO on http://localhost:4000
npm run dev:mock    # terminal 2: app pointed at the mock (uses .env.mock)
```

The mock serves generated data and emits `live_occupancy` and `alert` events every few seconds. It exists for
local development and demos only and is never part of the production build.

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Dev server against the backend in `.env` |
| `npm run dev:mock` | Dev server against the local mock API |
| `npm run mock` | Start the mock API |
| `npm run build` | Type-check and produce a production build in `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run typecheck` | TypeScript check without emitting |

## Configuration

Environment variables are read at build time (Vite `VITE_*`).

| Variable | Description |
|---|---|
| `VITE_API_BASE_URL` | REST base URL, e.g. `https://hiring-dev.internal.kloudspot.com/api` |
| `VITE_SOCKET_URL` | Socket.IO origin (no `/api` suffix) |
| `VITE_SITE_ID` | Optional site/venue id, included in analytics payloads when set |

`.env` is git-ignored. `.env.example` documents the defaults.

## Architecture

Feature-based layout. Each feature owns its API client, hooks, types and UI.

```
src/
  app/         providers, router (lazy-loaded routes)
  config/      env, endpoint paths, socket event names
  lib/         axios client (auth header + 401 handling), socket, query client, token storage, theme
  components/  layout shell and shared UI (StatCard, Pagination, states, icons)
  features/
    auth/      login API, AuthContext, ProtectedRoute, LoginPage
    dashboard/ analytics API + response mappers, query hooks, charts, DashboardPage
    entries/   entries API, query hook, EntriesPage
    realtime/  Socket.IO hook (live_occupancy, alert) and AlertsPanel
  utils/       formatting, date ranges, defensive response normalizers
mock/          local mock API (development only)
```

Key decisions:

- **Server state via TanStack Query.** Caching, loading and error states and retries live in one place. The
  entries table keeps the previous page visible while the next loads.
- **Real-time over Socket.IO, not polling.** Live occupancy and alerts arrive as events; REST is used only for
  historical data.
- **Route-level code splitting.** Pages are lazy-loaded to keep the initial bundle small.
- **Contract isolation.** Request bodies, response field names and endpoint paths are confined to the API
  modules and `config/endpoints.ts`, so a backend change touches one file, not the UI.
- **Dashboard comparison.** "vs yesterday" compares today so far against the same elapsed time window
  yesterday, so the comparison is like-for-like.

## Backend contract

| Purpose | Method and path |
|---|---|
| Authenticate | `POST /auth/login` |
| Sites | `GET /sites` |
| Average dwell time | `POST /analytics/dwell` |
| Today's footfall | `POST /analytics/footfall` |
| Occupancy time series | `POST /analytics/occupancy` |
| Demographics (pie / time series) | `POST /analytics/demographics` |
| Entries (paginated) | `POST /analytics/entry-exit` |

Socket.IO events: `live_occupancy` (count per zone or floor) and `alert` (action, zone, site, severity).

> **Swagger is the source of truth.** Every analytics endpoint requires a `siteId`. The app loads the site list
> from `GET /sites` after login and exposes a site selector in the top bar; the choice is remembered in
> `localStorage`. Entries are paginated with a 1-based `pageNumber` and return `totalRecords`. Timestamps are UTC
> epoch milliseconds. Mappers live in `features/dashboard/api/analyticsApi.ts` and
> `features/entries/api/entriesApi.ts`.

## Security

- All routes except `/login` are protected; unauthenticated users are redirected to the login page.
- The token is stored in `sessionStorage` and attached to requests by an Axios interceptor. It is never logged.
- A `401` response clears the session and returns the user to login.
- No credentials or secrets are committed. `.env` is git-ignored.

## Deployment

The build is a static bundle (`npm run build` produces `dist/`) and can be hosted on Netlify, Vercel, Render,
GitHub Pages or Firebase Hosting.

- Set `VITE_API_BASE_URL` and `VITE_SOCKET_URL` in the host's environment settings.
- SPA fallback is configured through `vercel.json` (Vercel) and `public/_redirects` (Netlify/Render). Other
  hosts must rewrite unknown paths to `index.html`.
- The backend must allow the deployed origin through CORS.

## Known limitations

- The backend's live simulation must be running (`GET /sim/start`, authenticated) for non-zero data and live Socket.IO events. Entry records do not include a gender field in Swagger, so the Gender column shows "—" unless the API returns one.
- Layout targets standard desktop viewports and degrades gracefully on narrower screens.
- There is no automated test suite yet. Recommended next steps are unit tests for the response mappers and
  integration tests for the auth flow, using Vitest, React Testing Library and MSW.
