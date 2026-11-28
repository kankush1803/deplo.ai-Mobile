# deplo.ai Mobile

Mobile application for monitoring deployments, managing projects, checking logs, monitoring uptime, and receiving outage alerts.

## Tech Stack

### Mobile
- React Native
- Expo
- Expo Router
- JavaScript / JSX
- React Native Paper
- Axios
- Zustand
- TanStack Query
- Expo SecureStore
- Expo Notifications
- React Hook Form
- Zod
- Lucide React Native

### Backend
- Node.js
- Express.js
- PostgreSQL
- Prisma ORM

## Project Structure

```
deplo-ai-mobile/
├── mobile/          # Expo mobile application
├── server/          # Node.js Express backend
└── docs/            # Documentation
```

## Getting Started

### Prerequisites
- Node.js (v18+)
- npm
- PostgreSQL database

### Installation

```bash
# Install root dependencies
npm install

# Install mobile dependencies
npm run dev:mobile --install  # or cd mobile && npm install

# Install backend dependencies
npm run dev:server --install  # or cd server && npm install
```

### Running the project

```bash
# Run both mobile and backend concurrently
npm run dev

# Run mobile only
npm run dev:mobile

# Run backend only
npm run dev:server
```

### Backend setup

```bash
cd server
cp .env.example .env
# Edit .env with your database credentials
npm run prisma:generate
npm run prisma:migrate
npm run dev
```

The backend health endpoint is available at `GET /health`.

## License

ISC
