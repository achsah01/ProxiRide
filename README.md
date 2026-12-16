# ProxiRide

React Native application with an Express/Prisma backend.

## Current routing capability

The passenger search flow is an individual route planner using real address input and Google Routes API. Women’s Christian College is the mandatory campus endpoint and defaults to the pickup field:

> Women's Christian College, 369X+VCM, 51, College Road, opposite Standard Chartered Bank, Subba Road Avenue, Nungambakkam, Chennai, Tamil Nadu 600006, India

Exactly one endpoint must resolve to WCC. The other endpoint is entered by the user; if it is not city-qualified, the backend adds Chennai, Tamil Nadu, India as geocoding context. Google Routes API must resolve both addresses before a route is displayed. No fallback coordinates, route lines, or place records are invented.

The backend returns road geometry, distance, estimated road duration, normal duration, and up to two alternatives. The app can open the origin/destination in Google Maps for turn-by-turn navigation. The embedded map uses OpenStreetMap tiles and is a route preview, not live navigation.

## Free-only API setup

1. Get a no-cost Google Maps Demo Key using an eligible personal Google Account: https://developers.google.com/maps/demo-key . It requires no Google Cloud billing account and supports Compute Routes with a limit of 100 requests per day. It is for testing/prototyping, not production. The backend uses `TRAFFIC_UNAWARE` routing so it does not request the paid traffic-aware Pro feature.
2. Copy `backend/.env.example` to a private `backend/.env` and set `GOOGLE_ROUTES_API_KEY` to the Demo Key. Never commit `.env`, paste keys into chat, or put the key in the mobile bundle.
3. For persistent test-account/profile data, create a Neon Postgres Free project and set its connection string as `DATABASE_URL` in Render. Neon Free has finite compute, storage, and egress quotas; compute sleeps when idle and suspends when quotas are reached. Keep an independent export of important test data.

The Maps Demo Key is not a production service. If the provider rejects an address, the daily quota is exhausted, or no drivable route exists, the API returns an error and the app displays no fabricated route.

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

## Render free deployment

The root `render.yaml` defines one Render Free Docker web service in Singapore. Connect this GitHub repository to Render and create a Blueprint from the repository; select the Free plan. Set `DATABASE_URL` to the Neon Free Postgres direct (non-pooler) connection string and `GOOGLE_ROUTES_API_KEY` to the Google Maps Demo Key in Render's environment settings. The container runs `prisma migrate deploy` before starting the API. No paid Render service or Render Postgres database is required.

Render Free web services sleep after 15 minutes without inbound traffic and can take about a minute to wake. They have ephemeral local storage and are intended for testing/hobby projects, not production applications. Render Free Postgres expires after 30 days, so this setup deliberately uses an external free database instead. Do not attach a paid plan or add paid add-ons. If free quotas are exhausted, expect service suspension rather than upgrading.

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

The branch has not been deployed. This free-only setup is a hobby/test deployment, not a production-grade service: Render free compute sleeps, the Google Maps Demo Key is capped at 100 Compute Routes requests/day and is not for production, and Neon Free has resource quotas. Live traffic-aware routing is not included. The app's operational ride and booking endpoints are deliberately not mounted; only individual route planning and user-account/profile API routes are exposed. Before even a test release, set the Render secrets, apply reviewed Prisma migrations from a controlled release environment, set the actual HTTPS API URL in the mobile app, run backend/mobile checks, and complete a security/privacy review.
