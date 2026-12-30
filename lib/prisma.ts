import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client';

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
};

function createClient() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString || !/^postgres(ql)?:\/\//.test(connectionString)) {
    throw new Error('DATABASE_URL must be set to a PostgreSQL connection string (postgresql://...).');
  }
  // Hosted databases cap connections, and each server instance opens its own pool.
  return new PrismaClient({ adapter: new PrismaPg({ connectionString, max: 5 }) });
}

export const prisma = globalForPrisma.prisma ?? createClient();

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;
