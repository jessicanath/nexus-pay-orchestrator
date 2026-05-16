import { Injectable, UnauthorizedException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../common/prisma/prisma.service';
import { sha256 } from '@nexus-pay/shared';
import { TransactionStatus, EscrowStatus } from '@nexus-pay/database';

@Injectable()
export class WebhooksService {
  private readonly logger = new Logger(WebhooksService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {}

  verifyAirtmSignature(payload: string, signature: string): void {
    const secret = this.configService.get<string>('airtm.webhookSecret') ?? '';
    const expected = sha256(payload, secret);
    if (expected !== signature) throw new UnauthorizedException('Invalid Airtm signature');
  }

  verifyTrustlessWorkSignature(payload: string, signature: string): void {
    const secret = this.configService.get<string>('stellar.trustlessWorkWebhookSecret') ?? '';
    const expected = sha256(payload, secret);
    if (expected !== signature) throw new UnauthorizedException('Invalid TW signature');
  }

  async handleAirtmEvent(event: Record<string, unknown>) {
    this.logger.log(`Airtm event: ${event['type']}`);

    if (event['type'] === 'topup.completed') {
      const txId = event['transactionId'] as string;
      const amount = event['amount'] as number;
      const tx = await this.prisma.transaction.findFirst({
        where: { externalId: txId },
      });
      if (!tx) return;

      await this.prisma.$transaction([
        this.prisma.transaction.update({
          where: { id: tx.id },
          data: { status: TransactionStatus.COMPLETED },
        }),
        this.prisma.balance.update({
          where: { userId: tx.userId },
          data: { available: { increment: amount } },
        }),
      ]);
    }

    if (event['type'] === 'withdrawal.completed') {
      const txId = event['transactionId'] as string;
      const tx = await this.prisma.transaction.findFirst({ where: { externalId: txId } });
      if (!tx) return;

      await this.prisma.$transaction([
        this.prisma.transaction.update({
          where: { id: tx.id },
          data: { status: TransactionStatus.COMPLETED },
        }),
        this.prisma.balance.update({
          where: { userId: tx.userId },
          data: { reserved: { decrement: Number(tx.amount) } },
        }),
      ]);
    }
  }

  async handleTrustlessWorkEvent(event: Record<string, unknown>) {
    this.logger.log(`TrustlessWork event: ${event['type']}`);

    if (event['type'] === 'escrow.funded') {
      const contractId = event['contractId'] as string;
      await this.prisma.escrow.updateMany({
        where: { stellarContractId: contractId },
        data: { status: EscrowStatus.FUNDED },
      });
    }

    if (event['type'] === 'escrow.released') {
      const contractId = event['contractId'] as string;
      const txHash = event['txHash'] as string;
      await this.prisma.escrow.updateMany({
        where: { stellarContractId: contractId },
        data: { status: EscrowStatus.RELEASED, releaseTxHash: txHash },
      });
    }
  }
}
