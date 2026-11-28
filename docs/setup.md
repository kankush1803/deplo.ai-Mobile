# Setup

## Prerequisites

- Node.js (v18 or later)
- npm
- PostgreSQL database

## Installation

1. Clone the repository
2. Run `npm install` at the root to install root dependencies
3. Install mobile dependencies: `cd mobile && npm install`
4. Install backend dependencies: `cd server && npm install`

## Backend Configuration

1. Copy `server/.env.example` to `server/.env`
2. Update `DATABASE_URL` with your PostgreSQL credentials
3. Generate Prisma client: `cd server && npm run prisma:generate`
4. Run migrations: `cd server && npm run prisma:migrate`

## Running

```bash
# Run both mobile and backend
npm run dev

# Run mobile only
npm run dev:mobile

# Run backend only
npm run dev:server
```
