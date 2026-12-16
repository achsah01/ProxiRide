# ProxiRide

React Native application with an Express/Prisma backend.

## Current routing capability

The passenger search flow is an individual route planner using real address input and Google Routes API. Women’s Christian College is the mandatory campus endpoint and defaults to the pickup field:

> Women's Christian College, 369X+VCM, 51, College Road, opposite Standard Chartered Bank, Subba Road Avenue, Nungambakkam, Chennai, Tamil Nadu 600006, India

Exactly one endpoint must resolve to WCC. The other endpoint is entered by the user; if it is not city-qualified, the backend adds Chennai, Tamil Nadu, India as geocoding context. Google Routes API must resolve both addresses before a route is displayed. No fallback coordinates, route lines, or place records are invented.

The backend returns road geometry, distance, traffic-aware duration, normal duration, and up to two alternatives. The app can open the origin/destination in Google Maps for turn-by-turn navigation. The embedded map uses OpenStreetMap tiles and is a route preview, not live navigation.

## API setup

1. Create or select a Google Cloud project under the account responsible for billing.
2. Enable Routes API and attach a billing account.
3. Create a server-side API key. Restrict it to Routes API, set quotas, and configure billing alerts.
4. Copy `backend/.env.example` to a private `backend/.env`.
5. Set `GOOGLE_ROUTES_API_KEY` and `DATABASE_URL`. Never commit the real `.env`, paste keys into chat, or put the Routes API key in the mobile bundle.

Google Routes API is called only by the backend. If the provider rejects an address or cannot find a drivable route, the API returns an error and the app displays no fabricated route.

## Local backend

Requirements: Node.js 22+, npm, and PostgreSQL.

```sh
cd backend
npm ci
npx prisma generate
npm run typecheck
npm test
npm run build
npm run dev
```

Health endpoints: `GET /health` and `GET /health/database`.

## Container deployment

Build from the repository root:

```sh
docker build -f backend/Dockerfile -t proxiride-api ./backend
docker run --rm -p 4000:4000 --env-file backend/.env proxiride-api
```

Set production variables in the hosting provider's secret manager, not in the image. Use managed PostgreSQL with TLS, backups, and a least-privilege database user. Inspect `backend/prisma/migrations` before the first deploy. If reviewed migrations are present, apply them as a release step with `npx prisma migrate deploy`. If there are no migration directories, create and review an initial migration in a staging database first; do not use `prisma db push` as a production migration strategy.

## Deployment configuration

- `DATABASE_URL`: PostgreSQL connection string, preferably with TLS.
- `GOOGLE_ROUTES_API_KEY`: server-only key restricted to Routes API.
- `NODE_ENV=production` and the hosting provider's `PORT`.
- `CORS_ORIGINS`: comma-separated exact web origins if a browser client is hosted.
- `TRUST_PROXY_HOPS`: set only to the known trusted proxy hop count.

The Express app uses Helmet, a 32 KB JSON body limit, an explicit CORS allowlist in production, and a small per-process rate limit on route calculation. That rate limit is not shared across replicas; multi-instance deployments should enforce quotas at the API gateway or use shared Redis-backed rate limiting. Configure provider-level request limits, logs, uptime monitoring, and database backups.

## Mobile API URL

`src/services/api/config.ts` currently targets the Android emulator in development. A physical device needs the development computer's private LAN IP on the same Wi-Fi; a production app needs the HTTPS backend domain. Replace the production placeholder with the real API URL before making a release build. The root `package-lock.json` is currently stale relative to `package.json`; run `npm install` from the repository root and commit the regenerated lockfile before relying on reproducible mobile CI or release builds.

## Scope and release gate

This branch's routing flow is individual route planning only. It does not implement operational passenger/driver matching, dispatch, booking, pickup coordination, or live location sharing. Other ride and booking modules from earlier work have not been audited or certified for production use. Do not expose them as a live transport service based on this routing work.

The branch has not been deployed. Before release, verify Google billing and key restrictions, provision PostgreSQL, apply migrations, set the real HTTPS API URL in the mobile app, run backend and mobile checks, perform address-resolution and route smoke tests, and complete a security/privacy review.
