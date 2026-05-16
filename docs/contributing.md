# Contributing Guide

Thank you for your interest in contributing to NEXUS-PAY Orchestrator!

## Getting Started

1. Fork the repository and clone your fork
2. Follow [SETUP.md](../SETUP.md) to get the project running locally
3. Create a feature branch: `git checkout -b feat/your-feature`

## Development Workflow

```bash
# Install dependencies
npm install

# Generate Prisma client
npm run prisma:generate

# Start infrastructure
docker compose up -d

# Run migrations
npm run prisma:migrate

# Start API + Worker
npm run dev
```

## Code Standards

- **TypeScript strict mode** — no `any` without justification
- **NestJS conventions** — modules, services, controllers, guards
- **Conventional Commits** — `feat:`, `fix:`, `chore:`, `docs:`, `refactor:`
- **No secrets in code** — use environment variables
- **Idempotency** — all mutating operations must be idempotent

## Commit Messages

Follow [Conventional Commits](https://www.conventionalcommits.org/):

```
feat: add multi-milestone escrow support
fix: correct balance rollback on withdrawal failure
docs: update API design for escrow release
chore: upgrade bullmq to 5.9.0
```

## Pull Requests

1. Ensure `npm run lint`, `npm run type-check`, and `npm test` all pass
2. Add or update tests for your changes
3. Update documentation if you change API contracts
4. Fill in the PR template completely
5. Request review from a maintainer

## Testing

```bash
# Unit tests
npm test

# Watch mode
npm run test:watch

# Coverage
npm run test:cov -w apps/api

# E2E tests (requires running Postgres + Redis)
npm run test:e2e
```

## Adding a New Module

1. Create `apps/api/src/modules/<name>/`
2. Add `<name>.service.ts`, `<name>.controller.ts`, `<name>.module.ts`
3. Import the module in `app.module.ts`
4. Add DTOs to `packages/shared/src/dtos/`
5. Add Swagger decorators to the controller

## Reporting Issues

Use the GitHub issue templates:
- **Bug Report** — for unexpected behaviour
- **Feature Request** — for new ideas

## Code of Conduct

Be respectful and constructive. We follow the [Contributor Covenant](https://www.contributor-covenant.org/).
