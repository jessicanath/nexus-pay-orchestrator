# AI Development Guide

> Read this first before making changes to NEXUS-PAY Orchestrator.

## Stack at a Glance

| Layer | Technology |
|---|---|
| Runtime | Node.js 20 LTS |
| Language | TypeScript 5.4 (strict) |
| API Framework | NestJS 10 |
| ORM | Prisma 5 + PostgreSQL |
| Queues | BullMQ + Redis |
| Monorepo | npm Workspaces |
| Auth | JWT (passport-jwt) |
| Docs | Swagger / OpenAPI |

## Project Layout

```
nexus-pay/
├── apps/
│   ├── api/src/
│   │   ├── app.module.ts          # Root module
│   │   ├── main.ts                # Bootstrap
│   │   ├── config/                # Typed config factories
│   │   ├── common/
│   │   │   ├── prisma/            # PrismaService (global)
│   │   │   ├── queue/             # BullMQ queue providers (global)
│   │   │   ├── guards/            # JwtAuthGuard, RolesGuard
│   │   │   └── decorators/        # @Public(), @Roles(), @CurrentUser()
│   │   └── modules/
│   │       ├── auth/              # Register, login, JWT strategy
│   │       ├── balance/           # Top-up, withdraw, get balance
│   │       ├── escrow/            # Create, release, dispute
│   │       ├── transactions/      # History
│   │       ├── webhooks/          # Airtm + Trustless Work callbacks
│   │       └── health/            # GET /health
│   └── worker/src/
│       ├── main.ts                # Starts all workers
│       ├── clients/               # Airtm + TrustlessWork HTTP clients
│       └── workers/               # PaymentsWorker, StellarWorker
├── packages/
│   ├── shared/src/
│   │   ├── enums/                 # UserRole, TransactionType, etc.
│   │   ├── dtos/                  # Validated request/response shapes
│   │   └── utils/                 # Crypto helpers, Stellar conversions
│   ├── database/
│   │   └── prisma/schema.prisma   # Single source of truth for DB schema
│   └── sdk/src/
│       └── client.ts              # NexusPayClient (axios wrapper)
└── docs/                          # Architecture, API, contributing
```

## Key Conventions

- **Global providers**: `PrismaModule` and `QueueModule` are `@Global()` — inject `PrismaService` or queue tokens anywhere without re-importing.
- **Auth**: All routes are protected by `JwtAuthGuard` by default. Use `@Public()` to opt out.
- **Idempotency**: Check `idempotencyKey` before creating any transaction or escrow. Return the existing record if found.
- **Decimal precision**: All monetary amounts use `Decimal` in Prisma (`@db.Decimal(18,7)`). Convert to `Number` only at the response boundary.
- **Queue jobs**: Enqueue in the API, process in the worker. Never call Airtm or Trustless Work directly from the API.
- **Webhooks**: Always verify HMAC-SHA256 signatures before processing. Use `sha256()` from `@nexus-pay/shared`.

## Adding a Feature Checklist

- [ ] DTO in `packages/shared/src/dtos/`
- [ ] Prisma model change → new migration
- [ ] Service method with idempotency check
- [ ] Controller with `@ApiOperation` Swagger decorator
- [ ] Unit test (`*.spec.ts`)
- [ ] Update `docs/api-design.md` if endpoint changes
