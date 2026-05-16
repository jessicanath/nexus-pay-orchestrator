# Project Overview

## What is NEXUS-PAY Orchestrator?

NEXUS-PAY Orchestrator is a **self-hosted payments orchestration backend** for marketplace platforms. It provides a Web2-like payments experience (balances, top-ups, escrow checkout, withdrawals) while settling funds non-custodially on the **Stellar network** via Trustless Work.

## Problems Solved

**For marketplace builders:**
- Integrating payments, escrow, and fiat on/off-ramps from scratch is months of work.
- NEXUS-PAY provides a single, auditable API that handles the full payment lifecycle.

**For marketplace users:**
- Buyers need confidence their funds are protected until work is delivered.
- Sellers need guaranteed payment upon delivery.
- Both need fast, low-cost settlement — Stellar provides this.

## Core Features

| Feature | Description |
|---|---|
| User Balances | Internal USDC balance per user (available + reserved) |
| Top-ups | Fund balance via Airtm (fiat → USDC) |
| Escrow | Non-custodial escrow via Trustless Work on Stellar Soroban |
| Withdrawals | Withdraw balance to Airtm account |
| Idempotency | Safe retries — no double charges |
| Audit Logs | Full audit trail of all balance changes |
| Webhooks | Real-time event processing from Airtm and Trustless Work |

## Use Cases

### Freelance Marketplace
1. Client tops up balance via Airtm
2. Client creates escrow for a project → funds locked on Stellar
3. Freelancer delivers work
4. Client approves → escrow released, freelancer balance credited
5. Freelancer withdraws to Airtm

### E-commerce
- Buyer/seller escrow with delivery confirmation before release

### Gig Economy
- Worker/client escrow with job completion trigger

## Stellar Ecosystem Integration

| Product | Role |
|---|---|
| [Trustless Work](https://trustlesswork.com) | Non-custodial multi-release escrow on Stellar Soroban |
| [Airtm](https://airtm.com) | Fiat ↔ USDC on/off-ramp for Latin America and globally |
| [Stellar Horizon](https://developers.stellar.org/api) | Transaction verification and account queries |

## Roadmap

- [ ] Multi-milestone escrow (partial releases)
- [ ] Dispute resolution workflow with admin arbitration
- [ ] Stellar SEP-24 anchor integration for additional fiat rails
- [ ] Notification service (email / push)
- [ ] Admin dashboard
- [ ] Multi-currency support
