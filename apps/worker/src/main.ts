import 'reflect-metadata';
import { config } from 'dotenv';
config();

import { PaymentsWorker } from './workers/payments.worker';
import { StellarWorker } from './workers/stellar.worker';

async function bootstrap() {
  console.log('⚙️  NEXUS-PAY Worker starting...');
  new PaymentsWorker();
  new StellarWorker();
  console.log('✅ Workers registered and listening');
}

bootstrap().catch((err) => {
  console.error('Worker bootstrap failed:', err);
  process.exit(1);
});
