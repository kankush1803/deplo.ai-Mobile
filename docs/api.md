# API

The backend exposes a REST API. The base URL is configured via the `EXPO_PUBLIC_API_URL` environment variable on mobile and `PORT` on the server.

## Health

`GET /health` - Returns server status.
