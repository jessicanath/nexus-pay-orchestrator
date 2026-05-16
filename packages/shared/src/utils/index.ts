import { createHash, randomBytes } from 'crypto';

/** Generate a URL-safe idempotency key */
export function generateIdempotencyKey(): string {
  return randomBytes(16).toString('hex');
}

/** Hash a value with SHA-256 (for webhook signature verification) */
export function sha256(value: string, secret: string): string {
  return createHash('sha256').update(`${secret}${value}`).digest('hex');
}

/** Convert a decimal amount to Stellar stroops (1 XLM = 10_000_000 stroops) */
export function toStroops(amount: number): string {
  return Math.round(amount * 10_000_000).toString();
}

/** Convert stroops to decimal */
export function fromStroops(stroops: string): number {
  return parseInt(stroops, 10) / 10_000_000;
}

/** Round to 7 decimal places (Stellar precision) */
export function roundStellar(amount: number): number {
  return Math.round(amount * 1e7) / 1e7;
}

/** Sleep for ms milliseconds */
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Mask a string for logging (show first 4 and last 4 chars) */
export function maskSecret(value: string): string {
  if (value.length <= 8) return '****';
  return `${value.slice(0, 4)}...${value.slice(-4)}`;
}
