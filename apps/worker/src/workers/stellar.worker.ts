import { Worker, Job } from 'bullmq';
import { QueueName, JobName } from '@nexus-pay/shared';
import { PrismaClient } from '@nexus-pay/database';

const prisma = new PrismaClient();

const redisConnection = {
  host: process.env.REDIS_HOST ?? 'localhost',
  port: parseInt(process.env.REDIS_PORT ?? '6379', 10),
  password: process.env.REDIS_PASSWORD,
};

export class StellarWorker {
  private readonly worker: Worker;

  constructor() {
    this.worker = new Worker(QueueName.STELLAR, this.process.bind(this), {
      connection: redisConnection,
      concurrency: 2,
    });

    this.worker.on('completed', (job) => console.log(`✅ Stellar job ${job.id} done`));
    this.worker.on('failed', (job, err) =>
      console.error(`❌ Stellar job ${job?.id} failed:`, err.message),
    );
  }

  private async process(job: Job): Promise<void> {
    if (job.name === JobName.SYNC_STELLAR_TX) {
      await this.syncTransaction(job.data);
    }
  }

  private async syncTransaction(data: { escrowId: string; txHash: string }) {
    // Verify the transaction on Stellar Horizon and update the escrow record
    const horizonUrl = process.env.STELLAR_HORIZON_URL ?? 'https://horizon-testnet.stellar.org';
    const res = await fetch(`${horizonUrl}/transactions/${data.txHash}`);
    if (!res.ok) throw new Error(`Horizon returned ${res.status} for tx ${data.txHash}`);

    const tx = await res.json() as { successful: boolean };
    if (tx.successful) {
      await prisma.escrow.update({
        where: { id: data.escrowId },
        data: { stellarTxHash: data.txHash },
      });
    }
  }
}
