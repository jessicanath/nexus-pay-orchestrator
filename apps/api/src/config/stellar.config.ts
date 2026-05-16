import { registerAs } from '@nestjs/config';

export default registerAs('stellar', () => ({
  network: process.env.STELLAR_NETWORK ?? 'testnet',
  horizonUrl:
    process.env.STELLAR_HORIZON_URL ?? 'https://horizon-testnet.stellar.org',
  platformPublicKey: process.env.STELLAR_PLATFORM_PUBLIC_KEY ?? '',
  platformSecretKey: process.env.STELLAR_PLATFORM_SECRET_KEY ?? '',
  trustlessWorkApiUrl:
    process.env.TRUSTLESS_WORK_API_URL ?? 'https://api.trustlesswork.com/v1',
  trustlessWorkApiKey: process.env.TRUSTLESS_WORK_API_KEY ?? '',
  trustlessWorkWebhookSecret: process.env.TRUSTLESS_WORK_WEBHOOK_SECRET ?? '',
}));
