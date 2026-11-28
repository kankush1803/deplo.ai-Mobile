# Database

The backend uses PostgreSQL with Prisma ORM. The schema is defined in `server/prisma/schema.prisma`.

## Setup

1. Copy `server/.env.example` to `server/.env`
2. Set `DATABASE_URL` to your PostgreSQL connection string
3. Run `npm run prisma:generate` to generate the Prisma client
4. Run `npm run prisma:migrate` to create migrations
