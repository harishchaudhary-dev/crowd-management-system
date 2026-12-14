# Crowd Management System

React + TypeScript + Vite frontend: login, live overview dashboard, paginated crowd entries.

## Run
```bash
npm install
cp .env.example .env
npm run dev       # http://localhost:5173
npm run build     # production build in dist/
```

## Structure (feature-based)
```
src/
  app/         providers, router (lazy routes)
  config/      env + endpoints + socket event names
  lib/         axios client (auth + 401 handling), socket, query client, token storage
  components/  layout + shared UI (StatCard, Pagination, states)
  features/
    auth/      api, AuthContext, ProtectedRoute, LoginPage
    dashboard/ api (response mappers), hooks, charts, DashboardPage
    entries/   api, hook, EntriesPage
    realtime/  Socket.IO hook (live_occupancy, alert) + AlertsPanel
  utils/       formatting, date ranges, defensive normalizers
```

## Backend contract
Swagger is authoritative. The Swagger/Figma links weren't accessible while scaffolding, so request bodies
and response field names are **assumptions isolated in one place** — adjust if Swagger differs:
- `features/dashboard/api/analyticsApi.ts` (`buildPayload`, mappers) and `features/entries/api/entriesApi.ts`
- `config/endpoints.ts` (paths, socket event names), `.env` (`VITE_API_BASE_URL`, `VITE_SOCKET_URL`, `VITE_SITE_ID`)

## Security
Token lives in sessionStorage, is attached via an axios interceptor, never logged; a 401 clears it and redirects to login.

## Deploy
Static build. `public/_redirects` (Netlify/Render) and `vercel.json` provide SPA fallback.
