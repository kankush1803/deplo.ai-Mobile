# API

The backend exposes a REST API under `/api`. The base URL is configured via `EXPO_PUBLIC_API_URL` on mobile and `PORT` on the server.

## Health
- `GET /health` - Returns server status.

## Providers (`/api/provider`)
All endpoints except `/webhook/vercel` require a Bearer JWT token.
- `GET /api/provider/connections` - List connected providers (`vercel`, `github`) without exposing tokens.
- `POST /api/provider/connect` - Verify & encrypt a provider token (`{ provider, token, teamId? }`), save connection, and run initial sync. Rate limited (10 req/min).
- `POST /api/provider/sync` - Sync all active provider connections for the current user. Rate limited (10 req/min).
- `POST /api/provider/:provider/sync` - Sync a specific provider (`vercel` or `github`). Rate limited (10 req/min).
- `DELETE /api/provider/:provider` - Disconnect and delete the stored provider token.
- `POST /api/provider/webhook/vercel` - Receive Vercel deployment webhooks (verifies `x-vercel-signature` HMAC-SHA1 when `VERCEL_WEBHOOK_SECRET` is set).

## Projects & Deployments
- `GET /api/projects` - List projects (including provider-synced projects) with recent deployments.
- `GET /api/projects/:id/deployments` - List deployments for a project.
- `GET /api/deployments` - List deployments across projects (`?projectId=&status=&provider=`).
- `GET /api/deployments/:id` - Get deployment details.
- `GET /api/deployments/:id/logs` - Get build logs (fetches on-demand from Vercel/GitHub for provider-synced deployments).
- `POST /api/deployments/:id/retry` - Retry a manual deployment (returns `409` for provider-synced deployments).
