# API Design

Base URL: `http://localhost:4000/api/v1`  
Interactive docs: `http://localhost:4000/api/docs` (Swagger UI)

All authenticated endpoints require `Authorization: Bearer <token>`.

## Auth

| Method | Path | Description |
|--------|------|-------------|
| POST | `/auth/register` | Register a new user |
| POST | `/auth/login` | Login, returns JWT |

### Register
```json
POST /auth/register
{
  "email": "buyer@example.com",
  "password": "Secret1234!",
  "name": "Alice",
  "role": "BUYER"
}
```

### Login
```json
POST /auth/login
{ "email": "buyer@example.com", "password": "Secret1234!" }

→ { "accessToken": "eyJ...", "user": { "id": "...", "email": "...", "name": "...", "role": "BUYER" } }
```

## Balance

| Method | Path | Description |
|--------|------|-------------|
| GET | `/balance` | Get current balance |
| POST | `/balance/topup` | Initiate Airtm top-up |
| POST | `/balance/withdraw` | Withdraw to Airtm |

### Top-up
```json
POST /balance/topup
{
  "amount": 100.00,
  "airtmAccount": "alice@airtm.com",
  "idempotencyKey": "optional-unique-key"
}
→ { "transactionId": "uuid" }
```

## Transactions

| Method | Path | Description |
|--------|------|-------------|
| GET | `/transactions?page=1&limit=20` | Paginated transaction history |

## Escrow

| Method | Path | Description |
|--------|------|-------------|
| POST | `/escrow` | Create escrow (buyer locks funds) |
| GET | `/escrow/:id` | Get escrow details |
| POST | `/escrow/release` | Release funds to seller |
| POST | `/escrow/dispute` | Open a dispute |

### Create Escrow
```json
POST /escrow
{
  "sellerId": "uuid-of-seller",
  "amount": 50.00,
  "description": "Logo design project",
  "orderId": "order-123",
  "idempotencyKey": "optional-unique-key"
}
```

### Release Escrow
```json
POST /escrow/release
{ "escrowId": "uuid" }
```

## Webhooks

| Method | Path | Description |
|--------|------|-------------|
| POST | `/webhooks/airtm` | Airtm payment events |
| POST | `/webhooks/trustless-work` | Trustless Work escrow events |

Webhooks are verified via HMAC-SHA256 signatures in the `x-airtm-signature` / `x-tw-signature` headers.

## Health

| Method | Path | Description |
|--------|------|-------------|
| GET | `/health` | Liveness check (no auth required) |

## Error Format

```json
{
  "statusCode": 400,
  "message": "Insufficient balance",
  "error": "Bad Request"
}
```

## Idempotency

Pass `idempotencyKey` in the request body for any mutating operation. Duplicate requests with the same key return the original response without re-processing.
