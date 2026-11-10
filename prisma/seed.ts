import { readFile } from 'node:fs/promises';
import { PrismaClient } from '../generated/prisma/client';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';

type SeedData = {
  categories: Array<{
    id: string;
    name: string;
    description?: string;
    lowStockThreshold?: number;
  }>;
  items: Array<{
    id: string;
    name: string;
    sku?: string;
    categoryId: string;
    price: number;
    stock: number;
    lowStockThreshold: number;
  }>;
  stockMovements: Array<{
    id: string;
    itemId: string | null;
    type: 'IN' | 'OUT';
    quantity: number;
    reason: string;
    createdAt: string;
  }>;
};

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL ?? 'file:./dev.db',
});
const prisma = new PrismaClient({ adapter });
const data = JSON.parse(await readFile(new URL('../db.json', import.meta.url), 'utf8')) as SeedData;

for (const category of data.categories) {
  await prisma.category.upsert({
    where: { id: category.id },
    update: {
      name: category.name,
      description: category.description || null,
      lowStockThreshold: category.lowStockThreshold ?? null,
    },
    create: {
      id: category.id,
      name: category.name,
      description: category.description || null,
      lowStockThreshold: category.lowStockThreshold ?? null,
    },
  });
}

for (const item of data.items) {
  await prisma.item.upsert({
    where: { id: item.id },
    update: {
      name: item.name,
      sku: item.sku || null,
      categoryId: item.categoryId,
      price: item.price,
      stock: item.stock,
      lowStockThreshold: item.lowStockThreshold,
    },
    create: item,
  });
}

for (const movement of data.stockMovements) {
  if (movement.itemId === null) continue;
  await prisma.stockMovement.upsert({
    where: { id: movement.id },
    update: {
      itemId: movement.itemId,
      type: movement.type,
      quantity: movement.quantity,
      reason: movement.reason,
      createdAt: new Date(movement.createdAt),
    },
    create: {
      id: movement.id,
      itemId: movement.itemId,
      type: movement.type,
      quantity: movement.quantity,
      reason: movement.reason,
      createdAt: new Date(movement.createdAt),
    },
  });
}

console.log(`Seeded ${data.categories.length} categories, ${data.items.length} items, and valid stock movements.`);
await prisma.$disconnect();
