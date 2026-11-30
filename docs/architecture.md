# Architecture

The deplo.ai Mobile application consists of two main parts:

## Mobile (Expo + React Native)
A cross-platform mobile application built with Expo and Expo Router for navigation, React Query for caching/polling, and Zustand for client state. Provider tokens are never stored on the device.

## Backend (Node.js + Express)
A REST API built with Express.js, PostgreSQL, and Prisma ORM.

### Provider Sync Architecture
- **Adapters (`server/src/integrations/`)**: Plain CommonJS modules (`vercel.adapter.js`, `github.adapter.js`) normalize external REST API responses into canonical project, deployment (`queued`, `building`, `ready`, `error`), and log shapes.
- **Token Security (`server/src/utils/crypto.js`, `redact.js`, `serialize.js`)**: Provider tokens are encrypted at rest with AES-256-GCM (`ENCRYPTION_KEY`), redacted from error logs, and stripped from all API responses.
- **Sync Service & Scheduler (`server/src/services/sync.service.js`, `server/src/jobs/sync.job.js`)**: Upserts projects and deployments idempotently into PostgreSQL. A `node-cron` scheduler syncs active connections every 2 minutes with concurrency 3 and rate-limit backoff. Note: on Render's free tier, the web service sleeps after 15 minutes of inactivity, so background cron only runs while the instance is awake; users can trigger `POST /api/provider/sync` on demand from Settings.

## Communication
The mobile app communicates with the backend via REST API using Axios.
