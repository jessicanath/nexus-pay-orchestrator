import { Test, TestingModule } from '@nestjs/testing';
import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { AuthService } from './auth.service';
import { PrismaService } from '../../common/prisma/prisma.service';
import * as bcrypt from 'bcrypt';

const mockPrisma = {
  user: {
    findUnique: jest.fn(),
    create: jest.fn(),
  },
};

const mockJwt = { sign: jest.fn().mockReturnValue('token') };

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: JwtService, useValue: mockJwt },
      ],
    }).compile();
    service = module.get(AuthService);
    jest.clearAllMocks();
  });

  it('register throws ConflictException if email exists', async () => {
    mockPrisma.user.findUnique.mockResolvedValue({ id: '1' });
    await expect(
      service.register({ email: 'a@b.com', password: 'pass', name: 'A' }),
    ).rejects.toThrow(ConflictException);
  });

  it('login throws UnauthorizedException for wrong password', async () => {
    mockPrisma.user.findUnique.mockResolvedValue({
      id: '1',
      email: 'a@b.com',
      name: 'A',
      role: 'BUYER',
      isActive: true,
      passwordHash: await bcrypt.hash('correct', 12),
    });
    await expect(
      service.login({ email: 'a@b.com', password: 'wrong' }),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('login returns token for valid credentials', async () => {
    const hash = await bcrypt.hash('Secret1234!', 12);
    mockPrisma.user.findUnique.mockResolvedValue({
      id: '1', email: 'a@b.com', name: 'A', role: 'BUYER', isActive: true, passwordHash: hash,
    });
    const result = await service.login({ email: 'a@b.com', password: 'Secret1234!' });
    expect(result.accessToken).toBe('token');
  });
});
