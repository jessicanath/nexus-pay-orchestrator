import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ForbiddenException,
  Inject,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Queue } from 'bullmq';
import { PrismaService } from '../../common/prisma/prisma.service';
import { PAYMENTS_QUEUE } from '../../common/queue/queue.module';
import {
  CreateEscrowDto,
  ReleaseEscrowDto,
  DisputeEscrowDto,
  EscrowResponseDto,
  JobName,
  generateIdempotencyKey,
} from '@nexus-pay/shared';
import { EscrowStatus, TransactionType, TransactionStatus } from '@nexus-pay/database';

@Injectable()
export class EscrowService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
    @Inject(PAYMENTS_QUEUE) private readonly paymentsQueue: Queue,
  ) {}

  async create(buyerId: string, dto: CreateEscrowDto): Promise<EscrowResponseDto> {
    const key = dto.idempotencyKey ?? generateIdempotencyKey();

    const existing = await this.prisma.escrow.findUnique({ where: { idempotencyKey: key } });
    if (existing) return this.toDto(existing);

    const balance = await this.prisma.balance.findUnique({ where: { userId: buyerId } });
    if (!balance || Number(balance.available) < dto.amount) {
      throw new BadRequestException('Insufficient balance to fund escrow');
    }

    const feePercent = this.configService.get<number>('app.platformFeePercent') ?? 0.01;
    const totalAmount = dto.amount * (1 + feePercent);

    const escrow = await this.prisma.$transaction(async (p) => {
      await p.balance.update({
        where: { userId: buyerId },
        data: {
          available: { decrement: totalAmount },
          reserved: { increment: totalAmount },
        },
      });

      const e = await p.escrow.create({
        data: {
          buyerId,
          sellerId: dto.sellerId,
          amount: dto.amount,
          description: dto.description,
          orderId: dto.orderId,
          idempotencyKey: key,
          status: EscrowStatus.PENDING,
        },
      });

      await p.transaction.create({
        data: {
          userId: buyerId,
          type: TransactionType.ESCROW_LOCK,
          status: TransactionStatus.PENDING,
          amount: totalAmount,
          description: `Escrow lock for order ${dto.orderId ?? e.id}`,
          escrowId: e.id,
        },
      });

      return e;
    });

    await this.paymentsQueue.add(JobName.PROCESS_ESCROW_RELEASE, {
      escrowId: escrow.id,
      action: 'create',
    });

    return this.toDto(escrow);
  }

  async findOne(escrowId: string, userId: string): Promise<EscrowResponseDto> {
    const escrow = await this.prisma.escrow.findUnique({ where: { id: escrowId } });
    if (!escrow) throw new NotFoundException('Escrow not found');
    if (escrow.buyerId !== userId && escrow.sellerId !== userId) {
      throw new ForbiddenException();
    }
    return this.toDto(escrow);
  }

  async release(userId: string, dto: ReleaseEscrowDto): Promise<EscrowResponseDto> {
    const escrow = await this.prisma.escrow.findUnique({ where: { id: dto.escrowId } });
    if (!escrow) throw new NotFoundException('Escrow not found');
    if (escrow.buyerId !== userId) throw new ForbiddenException('Only buyer can release');
    if (escrow.status !== EscrowStatus.FUNDED) {
      throw new BadRequestException(`Cannot release escrow in status: ${escrow.status}`);
    }

    const updated = await this.prisma.escrow.update({
      where: { id: dto.escrowId },
      data: { status: EscrowStatus.RELEASED },
    });

    await this.paymentsQueue.add(JobName.PROCESS_ESCROW_RELEASE, {
      escrowId: dto.escrowId,
      action: 'release',
    });

    return this.toDto(updated);
  }

  async dispute(userId: string, dto: DisputeEscrowDto): Promise<EscrowResponseDto> {
    const escrow = await this.prisma.escrow.findUnique({ where: { id: dto.escrowId } });
    if (!escrow) throw new NotFoundException('Escrow not found');
    if (escrow.buyerId !== userId && escrow.sellerId !== userId) {
      throw new ForbiddenException();
    }
    if (![EscrowStatus.FUNDED, EscrowStatus.RELEASED].includes(escrow.status)) {
      throw new BadRequestException(`Cannot dispute escrow in status: ${escrow.status}`);
    }

    const updated = await this.prisma.escrow.update({
      where: { id: dto.escrowId },
      data: { status: EscrowStatus.DISPUTED, disputeReason: dto.reason },
    });

    return this.toDto(updated);
  }

  private toDto(e: {
    id: string; buyerId: string; sellerId: string; amount: unknown;
    currency: string; status: string; stellarContractId: string | null;
    stellarTxHash: string | null; description: string; orderId: string | null;
    createdAt: Date; updatedAt: Date;
  }): EscrowResponseDto {
    return {
      id: e.id,
      buyerId: e.buyerId,
      sellerId: e.sellerId,
      amount: Number(e.amount),
      currency: e.currency,
      status: e.status as EscrowResponseDto['status'],
      stellarContractId: e.stellarContractId,
      stellarTxHash: e.stellarTxHash,
      description: e.description,
      orderId: e.orderId,
      createdAt: e.createdAt,
      updatedAt: e.updatedAt,
    };
  }
}
