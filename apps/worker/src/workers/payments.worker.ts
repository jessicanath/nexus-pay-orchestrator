import { Worker, Job } from 'bullmq';
import { PrismaClient } from '@nexus-pay/database';
import { JobName, QueueName } from '@nexus-pay/shared';
import { AirtmClient } from '../clients/airtm.client';
import { TrustlessWorkClient } from '../clients/trustless-work.client';
import { TransactionStatus, EscrowStatus } from '@nexus-pay/database';

const prisma = new PrismaClient();
const airtm = new AirtmClient();
const tw = new TrustlessWorkClient();

const redisConnection = {
  host: process.env.REDIS_HOST ?? 'localhost',
  port: parseInt(process.env.REDIS_PORT ?? '6379', 10),
  password: process.env.REDIS_PASSWORD,
};

export class PaymentsWorker {
  private readonly worker: Worker;

  constructor() {
    this.worker = new Worker(QueueName.PAYMENTS, this.process.bind(this), {
      connection: redisConnection,
      concurrency: 5,
    });

    this.worker.on('completed', (job) => console.log(`✅ Job ${job.id} (${job.name}) completed`));
    this.worker.on('failed', (job, err) =>
      console.error(`❌ Job ${job?.id} (${job?.name}) failed:`, err.message),
    );
  }

  private async process(job: Job): Promise<void> {
    switch (job.name) {
      case JobName.PROCESS_TOPUP:
        return this.handleTopUp(job);
      case JobName.PROCESS_WITHDRAWAL:
        return this.handleWithdrawal(job);
      case JobName.PROCESS_ESCROW_RELEASE:
        return this.handleEscrow(job);
      default:
        console.warn(`Unknown job: ${job.name}`);
    }
  }

  private async handleTopUp(job: Job) {
    const { transactionId, userId, amount, airtmAccount } = job.data;

    await prisma.transaction.update({
      where: { id: transactionId },
      data: { status: TransactionStatus.PROCESSING },
    });

    try {
      const result = await airtm.initiateTopUp({ transactionId, amount, airtmAccount });

      await prisma.transaction.update({
        where: { id: transactionId },
        data: { externalId: result.externalId },
      });
      // Balance credit happens via Airtm webhook (topup.completed)
    } catch (err) {
      await prisma.transaction.update({
        where: { id: transactionId },
        data: { status: TransactionStatus.FAILED },
      });
      throw err;
    }
  }

  private async handleWithdrawal(job: Job) {
    const { transactionId, amount, airtmAccount } = job.data;

    await prisma.transaction.update({
      where: { id: transactionId },
      data: { status: TransactionStatus.PROCESSING },
    });

    try {
      const result = await airtm.initiateWithdrawal({ transactionId, amount, airtmAccount });

      await prisma.transaction.update({
        where: { id: transactionId },
        data: { externalId: result.externalId },
      });
      // Balance debit finalised via Airtm webhook (withdrawal.completed)
    } catch (err) {
      // Rollback reserved balance
      const tx = await prisma.transaction.findUnique({ where: { id: transactionId } });
      if (tx) {
        await prisma.$transaction([
          prisma.balance.update({
            where: { userId: tx.userId },
            data: {
              available: { increment: Number(tx.amount) },
              reserved: { decrement: Number(tx.amount) },
            },
          }),
          prisma.transaction.update({
            where: { id: transactionId },
            data: { status: TransactionStatus.FAILED },
          }),
        ]);
      }
      throw err;
    }
  }

  private async handleEscrow(job: Job) {
    const { escrowId, action } = job.data;

    if (action === 'create') {
      const escrow = await prisma.escrow.findUnique({
        where: { id: escrowId },
        include: { buyer: true, seller: true },
      });
      if (!escrow) return;

      try {
        const result = await tw.createEscrow({
          buyerStellarAddress: escrow.buyer.email, // placeholder — real impl uses Stellar address
          sellerStellarAddress: escrow.seller.email,
          amount: escrow.amount.toString(),
          description: escrow.description,
          orderId: escrow.orderId ?? undefined,
        });

        await prisma.escrow.update({
          where: { id: escrowId },
          data: {
            stellarContractId: result.contractId,
            stellarTxHash: result.txHash,
            status: EscrowStatus.FUNDED,
          },
        });
      } catch (err) {
        await prisma.escrow.update({
          where: { id: escrowId },
          data: { status: EscrowStatus.CANCELLED },
        });
        throw err;
      }
    }

    if (action === 'release') {
      const escrow = await prisma.escrow.findUnique({ where: { id: escrowId } });
      if (!escrow?.stellarContractId) return;

      const result = await tw.releaseEscrow({
        contractId: escrow.stellarContractId,
        signerSecret: process.env.STELLAR_PLATFORM_SECRET_KEY ?? '',
      });

      await prisma.$transaction([
        prisma.escrow.update({
          where: { id: escrowId },
          data: { status: EscrowStatus.RELEASED, releaseTxHash: result.txHash },
        }),
        prisma.balance.update({
          where: { userId: escrow.sellerId },
          data: { available: { increment: Number(escrow.amount) } },
        }),
        prisma.transaction.create({
          data: {
            userId: escrow.sellerId,
            type: 'ESCROW_RELEASE',
            status: TransactionStatus.COMPLETED,
            amount: escrow.amount,
            description: `Escrow release for ${escrowId}`,
            escrowId,
          },
        }),
      ]);
    }
  }
}
