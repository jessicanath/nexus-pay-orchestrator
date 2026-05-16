# Architecture Overview

## System Design

NEXUS-PAY Orchestrator is a **monorepo** composed of two runtime applications and three shared packages.

```
┌─────────────────────────────────────────────────────────────────┐
│                        Client / Marketplace                      │
│                  (uses @nexus-pay/sdk or REST API)               │
└───────────────────────────┬─────────────────────────────────────┘
                            │ HTTPS
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│                      apps/api  (NestJS 10)                       │
│  ┌──────────┐ ┌─────────┐ ┌────────┐ ┌──────────┐ ┌─────────┐  │
│  │   Auth   │ │ Balance │ │ Escrow │ │  Txns    │ │Webhooks │  │
│  └──────────┘ └─────────┘ └────────┘ └──────────┘ └─────────┘  │
│                         │ Prisma ORM │                           │
└─────────────────────────┼────────────┼──────────────────────────┘
                          │            │
              ┌───────────▼──┐   ┌─────▼──────┐
              │  PostgreSQL  │   │   Redis     │
              └──────────────┘   └─────┬───────┘
                                       │ BullMQ queues
                            ┌──────────▼──────────┐
                            │   apps/worker        │
                            │  PaymentsWorker      │
                            │  StellarWorker       │
                            └──────┬───────┬───────┘
                                   │       │
                          ┌────────▼─┐ ┌───▼──────────────┐
                          │  Airtm   │ │  Trustless Work   │
                          │  API     │ │  (Stellar Soroban)│
                          └──────────┘ └──────────────────┘
```

## Packages

| Package | Purpose |
|---|---|
| `apps/api` | NestJS REST API, port 4000 |
| `apps/worker` | BullMQ job processor (async payments) |
| `packages/database` | Prisma schema, migrations, generated client |
| `packages/shared` | DTOs, enums, utility functions |
| `packages/sdk` | TypeScript client SDK for marketplace integrations |

## Payment Flows

### Top-up (Airtm → Internal Balance)
```
Client → POST /balance/topup
  → Transaction created (PENDING)
  → Job queued: PROCESS_TOPUP
  → Worker calls Airtm API
  → Airtm fires webhook: topup.completed
  → Balance.available += amount
  → Transaction → COMPLETED
```

### Escrow (Buyer pays Seller via Trustless Work)
```
Client → POST /escrow
  → Balance.available -= amount (reserved)
  → Escrow created (PENDING)
  → Job queued: PROCESS_ESCROW (create)
  → Worker calls Trustless Work API → Stellar contract deployed
  → Escrow → FUNDED

Client → POST /escrow/release
  → Escrow → RELEASED
  → Job queued: PROCESS_ESCROW (release)
  → Worker calls Trustless Work release
  → Seller Balance.available += amount
```

### Withdrawal (Internal Balance → Airtm)
```
Client → POST /balance/withdraw
  → Balance.available -= amount (reserved)
  → Transaction created (PENDING)
  → Job queued: PROCESS_WITHDRAWAL
  → Worker calls Airtm API
  → Airtm fires webhook: withdrawal.completed
  → Balance.reserved -= amount
  → Transaction → COMPLETED
```

## Idempotency

Every mutating endpoint accepts an optional `idempotencyKey`. If a request with the same key is received again, the original response is returned without re-processing. This prevents double-charges on network retries.

## Security

- JWT authentication (HS256, configurable expiry)
- Webhook signature verification (HMAC-SHA256) for both Airtm and Trustless Work
- Helmet HTTP headers
- Rate limiting via `@nestjs/throttler`
- Role-based access control (BUYER / SELLER / ADMIN)
- All secrets via environment variables — never hardcoded

## Database Schema

See [`packages/database/prisma/schema.prisma`](../packages/database/prisma/schema.prisma).

Key tables: `users`, `balances`, `transactions`, `escrows`, `audit_logs`, `idempotency_records`.
