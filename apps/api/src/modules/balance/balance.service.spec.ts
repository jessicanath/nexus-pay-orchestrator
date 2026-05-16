import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException } from '@nestjs/common';
import { BalanceService } from './balance.service';
import { PrismaService } from '../../common/prisma/prisma.service';
import { PAYMENTS_QUEUE } from '../../common/queue/queue.module';

const mockPrisma = {
  balance: { findUnique: jest.fn(), update: jest.fn() },
  transaction: { findUnique: jest.fn(), create: jest.fn() },
  $transaction: jest.fn(),
};
const mockQueue = { add: jest.fn() };

describe('BalanceService', () => {
  let service: BalanceService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BalanceService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: PAYMENTS_QUEUE, useValue: mockQueue },
      ],
    }).compile();
    service = module.get(BalanceService);
    jest.clearAllMocks();
  });

  it('withdraw throws BadRequestException when balance insufficient', async () => {
    mockPrisma.transaction.findUnique.mockResolvedValue(null);
    mockPrisma.balance.findUnique.mockResolvedValue({ available: 10, reserved: 0 });
    await expect(
      service.withdraw('user-1', { amount: 100, airtmAccount: 'acc' }),
    ).rejects.toThrow(BadRequestException);
  });

  it('topUp returns existing transactionId on duplicate idempotencyKey', async () => {
    mockPrisma.transaction.findUnique.mockResolvedValue({ id: 'existing-tx' });
    const result = await service.topUp('user-1', {
      amount: 50,
      airtmAccount: 'acc',
      idempotencyKey: 'dup-key',
    });
    expect(result.transactionId).toBe('existing-tx');
    expect(mockQueue.add).not.toHaveBeenCalled();
  });
});
