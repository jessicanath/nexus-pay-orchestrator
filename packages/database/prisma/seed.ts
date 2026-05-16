import { PrismaClient, UserRole } from '../src/generated/prisma';
import { createHash } from 'crypto';

const prisma = new PrismaClient();

function hashPassword(password: string): string {
  // In production use bcrypt; this is seed-only
  return createHash('sha256').update(password).digest('hex');
}

async function main() {
  console.log('🌱 Seeding database...');

  const admin = await prisma.user.upsert({
    where: { email: 'admin@nexuspay.dev' },
    update: {},
    create: {
      email: 'admin@nexuspay.dev',
      passwordHash: hashPassword('Admin1234!'),
      name: 'Admin User',
      role: UserRole.ADMIN,
      balance: { create: { available: 0, reserved: 0 } },
    },
  });

  const buyer = await prisma.user.upsert({
    where: { email: 'buyer@nexuspay.dev' },
    update: {},
    create: {
      email: 'buyer@nexuspay.dev',
      passwordHash: hashPassword('Buyer1234!'),
      name: 'Demo Buyer',
      role: UserRole.BUYER,
      balance: { create: { available: 500, reserved: 0 } },
    },
  });

  const seller = await prisma.user.upsert({
    where: { email: 'seller@nexuspay.dev' },
    update: {},
    create: {
      email: 'seller@nexuspay.dev',
      passwordHash: hashPassword('Seller1234!'),
      name: 'Demo Seller',
      role: UserRole.SELLER,
      balance: { create: { available: 0, reserved: 0 } },
    },
  });

  console.log(`✅ Seeded users: admin=${admin.id}, buyer=${buyer.id}, seller=${seller.id}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
