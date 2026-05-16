import {
  Injectable,
  BadRequestException,
  NotFoundException,
  Inject,
} from '@nestjs/common';
import { Queue } from 'bullmq';
import { PrismaService } from '../../common/prisma/prisma.service';
import { PAYMENTS_QUEUE } from '../../common/queue/queue.module';
import {
  TopUpDto,
  WithdrawDto,
  BalanceResponseDto,
  JobName,
  generateIdempotencyKey,
} from '@nexus-pay/shared';
import { TransactionType, TransactionStatus } from '@nexus-pay/database';

@Injectable()
export class BalanceService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(PAYMENTS_QUEUE) private readonly paymentsQueue: Queue,
  ) {}

  async getBalance(userId: string): Promise<BalanceResponseDto> {
    const balance = await this.prisma.balance.findUnique({ where: { userId } });
    if (!balance) throw new NotFoundException('Balance not found');
    return {
      userId,
      available: Number(balance.available),
      reserved: Number(balance.reserved),
      currency: balance.currency,
      updatedAt: balance.updatedAt,
    };
  }

  async topUp(userId: string, dto: TopUpDto) {
    const key = dto.idempotencyKey ?? generateIdempotencyKey();

    // Idempotency check
    const existing = await this.prisma.transaction.findUnique({
      where: { idempotencyKey: key },
    });
    if (existing) return { transactionId: existing.id };

    const tx = await this.prisma.transaction.create({
      data: {
        userId,
        type: TransactionType.TOPUP,
        status: TransactionStatus.PENDING,
        amount: dto.amount,
        description: `Top-up via Airtm (${dto.airtmAccount})`,
        idempotencyKey: key,
        metadata: { airtmAccount: dto.airtmAccount },
      },
    });

    await this.paymentsQueue.add(JobName.PROCESS_TOPUP, {
      transactionId: tx.id,
      userId,
      amount: dto.amount,
      airtmAccount: dto.airtmAccount,
    });

    return { transactionId: tx.id };
  }

  async withdraw(userId: string, dto: WithdrawDto) {
    const key = dto.idempotencyKey ?? generateIdempotencyKey();

    const existing = await this.prisma.transaction.findUnique({
      where: { idempotencyKey: key },
    });
    if (existing) return { transactionId: existing.id };

    const balance = await this.prisma.balance.findUnique({ where: { userId } });
    if (!balance || Number(balance.available) < dto.amount) {
      throw new BadRequestException('Insufficient balance');
    }

    const tx = await this.prisma.$transaction(async (p) => {
      await p.balance.update({
        where: { userId },
        data: {
          available: { decrement: dto.amount },
          reserved: { increment: dto.amount },
        },
      });
      return p.transaction.create({
        data: {
          userId,
          type: TransactionType.WITHDRAWAL,
          status: TransactionStatus.PENDING,
          amount: dto.amount,
          description: `Withdrawal to Airtm (${dto.airtmAccount})`,
          idempotencyKey: key,
          metadata: { airtmAccount: dto.airtmAccount },
        },
      });
    });

    await this.paymentsQueue.add(JobName.PROCESS_WITHDRAWAL, {
      transactionId: tx.id,
      userId,
      amount: dto.amount,
      airtmAccount: dto.airtmAccount,
    });

    return { transactionId: tx.id };
  }
}
