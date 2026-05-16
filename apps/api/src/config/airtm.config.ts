import { registerAs } from '@nestjs/config';

export default registerAs('airtm', () => ({
  apiUrl: process.env.AIRTM_API_URL ?? 'https://api.airtm.com/v1',
  appId: process.env.AIRTM_APP_ID ?? '',
  appSecret: process.env.AIRTM_APP_SECRET ?? '',
  webhookSecret: process.env.AIRTM_WEBHOOK_SECRET ?? '',
}));
