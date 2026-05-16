# Setup Guide

## Prerequisites

- **Node.js** 20 LTS — [download](https://nodejs.org)
- **npm** 10+
- **Docker** + **Docker Compose** (for local Postgres + Redis)
- **Git**

## 1. Clone the Repository

```bash
git clone https://github.com/jessicanath/nexus-pay-orchestrator.git
cd nexus-pay-orchestrator
```

## 2. Configure Environment

```bash
cp .env.example .env
```

Open `.env` and fill in:

| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `REDIS_HOST` / `REDIS_PORT` | Redis connection |
| `JWT_SECRET` | Long random string (min 32 chars) |
| `AIRTM_APP_ID` / `AIRTM_APP_SECRET` | From [Airtm Developer Portal](https://developers.airtm.com) |
| `AIRTM_WEBHOOK_SECRET` | Webhook signing secret from Airtm |
| `TRUSTLESS_WORK_API_KEY` | From [Trustless Work](https://trustlesswork.com) |
| `TRUSTLESS_WORK_WEBHOOK_SECRET` | Webhook signing secret from Trustless Work |
| `STELLAR_PLATFORM_PUBLIC_KEY` | Your platform Stellar account public key |
| `STELLAR_PLATFORM_SECRET_KEY` | Your platform Stellar account secret key |

For local development, the defaults in `.env.example` work with Docker Compose.

## 3. Install Dependencies

```bash
npm install
```

## 4. Start Infrastructure

```bash
docker compose up -d
```

This starts PostgreSQL on port 5432 and Redis on port 6379.

Verify:
```bash
docker compose ps
```

## 5. Set Up the Database

```bash
# Generate the Prisma client
npm run prisma:generate

# Run migrations
npm run prisma:migrate

# (Optional) Seed demo users
npm run prisma:seed
```

Demo credentials after seeding:
- Admin: `admin@nexuspay.dev` / `Admin1234!`
- Buyer: `buyer@nexuspay.dev` / `Buyer1234!`
- Seller: `seller@nexuspay.dev` / `Seller1234!`

## 6. Start the Application

```bash
# Start API + Worker concurrently
npm run dev
```

Or start them separately:
```bash
# Terminal 1 — API
npm run dev -w apps/api

# Terminal 2 — Worker
npm run dev -w apps/worker
```

## 7. Verify

```bash
curl http://localhost:4000/api/v1/health
# → { "status": "ok", "timestamp": "..." }
```

Open Swagger UI: [http://localhost:4000/api/docs](http://localhost:4000/api/docs)

## Useful Commands

```bash
npm run build              # Build all packages
npm test                   # Run all tests
npm run lint               # Lint all packages
npm run type-check         # TypeScript check
npm run prisma:studio      # Open Prisma Studio (DB GUI)
```

## Troubleshooting

**`Cannot connect to database`**  
Ensure Docker is running: `docker compose up -d`

**`Prisma client not generated`**  
Run `npm run prisma:generate` after any schema change.

**`Port 4000 already in use`**  
Change `PORT` in `.env`.
