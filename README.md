# NEXUS-PAY Orchestrator

```
███╗   ██╗███████╗██╗  ██╗██╗   ██╗███████╗      ██████╗  █████╗ ██╗   ██╗
████╗  ██║██╔════╝╚██╗██╔╝██║   ██║██╔════╝      ██╔══██╗██╔══██╗╚██╗ ██╔╝
██╔██╗ ██║█████╗   ╚███╔╝ ██║   ██║███████╗█████╗██████╔╝███████║ ╚████╔╝
██║╚██╗██║██╔══╝   ██╔██╗ ██║   ██║╚════██║╚════╝██╔═══╝ ██╔══██║  ╚██╔╝
██║ ╚████║███████╗██╔╝ ██╗╚██████╔╝███████║      ██║     ██║  ██║   ██║
╚═╝  ╚═══╝╚══════╝╚═╝  ╚═╝ ╚═════╝ ╚══════╝      ╚═╝     ╚═╝  ╚═╝   ╚═╝
```

**Marketplaces Orchestrator & Freelance Platform**

[![CI](https://github.com/jessicanath/nexus-pay-orchestrator/actions/workflows/ci.yml/badge.svg)](https://github.com/jessicanath/nexus-pay-orchestrator/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-20-green.svg)](https://nodejs.org)
[![NestJS](https://img.shields.io/badge/NestJS-10-red.svg)](https://nestjs.com)
[![Stellar](https://img.shields.io/badge/built%20on-Stellar-black.svg)](https://stellar.org)
[![Trustless Work](https://img.shields.io/badge/escrow-Trustless%20Work-blue.svg)](https://trustlesswork.com)

NEXUS-PAY Orchestrator is a **self-hosted payments orchestration system** for marketplace platforms. It delivers a Web2-like experience — balances, top-ups, escrow checkout, and withdrawals — while settling funds non-custodially on the **Stellar network** via Trustless Work.

---

## Features

| | |
|---|---|
| 💰 **User Balances** | Internal USDC balances with available/reserved split |
| ⚡ **Top-ups** | Fast reloads via Airtm (fiat → USDC) |
| 🤝 **Smart Escrow** | Non-custodial escrow via Trustless Work on Stellar Soroban |
| 💸 **Withdrawals** | Direct withdrawals to Airtm accounts |
| 🔐 **Secure** | JWT auth, HMAC webhook verification, rate limiting |
| 🔁 **Idempotent** | Safe retries — no double charges |
| 📋 **Audit Logs** | Full trail of every balance change |
| 📦 **SDK** | TypeScript client SDK for marketplace integrations |

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | NestJS 10 |
| Runtime | Node.js 20 LTS |
| Language | TypeScript 5.4 |
| Database | PostgreSQL 16 via Prisma 5 |
| Cache & Queues | Redis 7 + BullMQ |
| Monorepo | npm Workspaces |
| Escrow | Trustless Work (Stellar Soroban) |
| Fiat Rails | Airtm |

## Quick Start

```bash
# 1. Clone
git clone https://github.com/jessicanath/nexus-pay-orchestrator.git
cd nexus-pay-orchestrator

# 2. Configure
cp .env.example .env
# Edit .env with your Airtm and Trustless Work credentials

# 3. Install
npm install

# 4. Start infrastructure (Postgres + Redis)
docker compose up -d

# 5. Run migrations and generate Prisma client
npm run prisma:generate
npm run prisma:migrate

# 6. Seed demo data (optional)
npm run prisma:seed

# 7. Start API + Worker
npm run dev
```

API: `http://localhost:4000/api/v1`  
Swagger: `http://localhost:4000/api/docs`

See **[SETUP.md](SETUP.md)** for the full step-by-step guide.

## Project Structure

```
nexus-pay/
├── apps/
│   ├── api/          # NestJS REST API (port 4000)
│   └── worker/       # BullMQ async job processor
├── packages/
│   ├── shared/       # DTOs, enums, utilities
│   ├── database/     # Prisma schema + migrations
│   └── sdk/          # TypeScript client SDK
├── docs/             # Architecture, API design, contributing
└── .github/          # CI/CD workflows, issue templates
```

## Use Cases

**Freelance Marketplace**
1. Client tops up balance via Airtm
2. Client creates escrow for a project → funds locked on Stellar
3. Freelancer delivers work
4. Client approves → escrow released, freelancer balance credited
5. Freelancer withdraws to Airtm

Also suitable for: e-commerce, service marketplaces, digital goods, gig economy.

## Documentation

| Doc | Description |
|---|---|
| [Architecture](docs/architecture.md) | System design, flows, diagrams |
| [API Design](docs/api-design.md) | All endpoints with examples |
| [Overview](docs/overview.md) | Vision, use cases, roadmap |
| [Contributing](docs/contributing.md) | How to contribute |
| [AI Guide](docs/AI.md) | Guide for AI assistants (read first!) |
| [Setup](SETUP.md) | Step-by-step local setup |
| [Security](SECURITY.md) | Responsible disclosure |
| [Changelog](CHANGELOG.md) | Release history |

## SDK Usage

```typescript
import { NexusPayClient } from '@nexus-pay/sdk';

const client = new NexusPayClient({ baseURL: 'https://your-api.example.com/api/v1' });

await client.login({ email: 'buyer@example.com', password: 'Secret1234!' });

const balance = await client.getBalance();
// { available: 100, reserved: 0, currency: 'USDC' }

const escrow = await client.createEscrow({
  sellerId: 'seller-uuid',
  amount: 50,
  description: 'Logo design project',
});

await client.releaseEscrow({ escrowId: escrow.id });
```

## Contributing

Contributions are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) and open a PR against `main`.

All PRs must pass `npm run lint`, `npm run type-check`, and `npm test`.

## License

MIT — see [LICENSE](LICENSE).

## Acknowledgements

Built with ❤️ for the decentralized marketplace future.

- [NestJS](https://nestjs.com) — Progressive Node.js framework
- [Prisma](https://prisma.io) — Next-generation ORM
- [BullMQ](https://bullmq.io) — Premium message queue for Node.js
- [Trustless Work](https://trustlesswork.com) — Non-custodial escrow on Stellar
- [Airtm](https://airtm.com) — Payment infrastructure for emerging markets
- [Stellar](https://stellar.org) — Fast, low-cost blockchain network

---

🚀 **Empowering marketplaces with trustless payments** 🚀
