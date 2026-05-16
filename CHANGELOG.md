# Changelog

All notable changes to NEXUS-PAY Orchestrator are documented here.

Format follows [Keep a Changelog](https://keepachangelog.com/en/1.0.0/).  
Versioning follows [Semantic Versioning](https://semver.org/).

---

## [1.0.0] — 2026-05-16

### Added
- NestJS 10 monorepo with npm workspaces
- `apps/api` — REST API with Auth, Balance, Escrow, Transactions, Webhooks, Health modules
- `apps/worker` — BullMQ async processor for Airtm and Trustless Work jobs
- `packages/database` — Prisma 5 schema with PostgreSQL migrations and seed
- `packages/shared` — DTOs, enums, and utility functions
- `packages/sdk` — TypeScript client SDK (`NexusPayClient`)
- JWT authentication with role-based access control
- Idempotency support on all mutating endpoints
- HMAC-SHA256 webhook signature verification (Airtm + Trustless Work)
- Swagger / OpenAPI documentation at `/api/docs`
- Docker Compose for local Postgres + Redis
- GitHub Actions: CI, CodeQL, Release workflows
- Comprehensive documentation: architecture, API design, contributing, AI guide
