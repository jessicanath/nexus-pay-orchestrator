# Contributing to NEXUS-PAY Orchestrator

Thank you for contributing! Please read this document before opening a PR.

## Quick Contribution Guide

```bash
# Fork and clone
git clone https://github.com/jessicanath/nexus-pay-orchestrator.git
cd nexus-pay-orchestrator

# Create a branch
git checkout -b feat/your-feature

# Make changes, then verify
npm run lint
npm run type-check
npm test

# Commit (Conventional Commits)
git commit -m "feat: add multi-milestone escrow"

# Push and open a PR
git push origin feat/your-feature
```

## Commit Convention

We use [Conventional Commits](https://www.conventionalcommits.org/):

| Prefix | Use for |
|---|---|
| `feat:` | New feature |
| `fix:` | Bug fix |
| `docs:` | Documentation only |
| `chore:` | Tooling, deps, config |
| `refactor:` | Code change without feature/fix |
| `test:` | Adding or fixing tests |
| `perf:` | Performance improvement |

Breaking changes: append `!` — e.g. `feat!: rename escrow endpoint`

## What We Look For in PRs

- Tests for new behaviour
- No `any` without a comment explaining why
- Idempotency for all mutating operations
- Swagger `@ApiOperation` on new endpoints
- Updated docs if API contracts change

## Full Guide

See [docs/contributing.md](docs/contributing.md) for the complete development workflow.
