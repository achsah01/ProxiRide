# ProxiRide

React Native application with an Express/Prisma backend.

## Booking and trip flow

1. Driver publishes a ride (one end must be Women's Christian College).
2. Passenger searches, picks her destination or a suggested stop, sees the fare split, enters her mobile number and requests a seat.
3. Driver sees requests best match first and accepts or rejects. Accepting issues the passenger a 4-digit OTP and opens chat.
4. From 30 minutes before departure the driver enters the OTP. The first OTP starts the ride, removes it from search and declines unanswered requests.
5. Driver ends each passenger's ride. The passenger is asked to pay, and the ride moves to past rides.

Either side can cancel before the OTP is entered; passengers only until 10 minutes before departure.
Fare = full-route seat fare x (distance travelled / driver's route distance).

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

## Run on a physical Android phone

```sh
cd backend
npm ci
npx prisma migrate deploy
npm run dev                  # API on port 4000
# in a second terminal, at the repository root
npm install
adb reverse tcp:8081 tcp:8081
adb reverse tcp:4000 tcp:4000
npm run android
```

The debug app calls the API on the same host it loads its code from, so no IP address needs editing.
Set `GOOGLE_ROUTES_API_KEY` (and `GOOGLE_PLACES_API_KEY` for stop suggestions) in `backend/.env`.
To run the end-to-end backend test, set `TEST_DATABASE_URL` to a throwaway migrated database before `npm test`.

## Not production ready

There is no authentication yet (Phase 5): anyone who knows the API address can read users, bookings,
phone numbers and OTPs, or act as another user. Use test accounts and test phone numbers only.
