// One-time copy of a local SQLite dev.db into an empty PostgreSQL database.
// Usage: npm run db:import-sqlite [-- path/to/dev.db]   (needs Node.js 22.13+)
import 'dotenv/config';
import { DatabaseSync } from 'node:sqlite';
import { prisma } from '../lib/prisma';

type CategoryRow = { id: string; name: string; description: string | null; lowStockThreshold: number | null; createdAt: string; updatedAt: string };
type ItemRow = { id: string; name: string; sku: string | null; categoryId: string; price: number; stock: number; lowStockThreshold: number; createdAt: string; updatedAt: string };
type MovementRow = { id: string; itemId: string; type: 'IN' | 'OUT'; quantity: number; reason: string; createdAt: string };

const source = new DatabaseSync(process.argv[2] ?? 'dev.db', { readOnly: true });
const categories = source.prepare('SELECT * FROM "Category"').all() as CategoryRow[];
const items = source.prepare('SELECT * FROM "Item"').all() as ItemRow[];
const movements = source.prepare('SELECT * FROM "StockMovement"').all() as MovementRow[];
source.close();

try {
  await prisma.$transaction(async (tx) => {
    if ((await tx.category.count()) > 0 || (await tx.item.count()) > 0) {
      throw new Error('The target database already has data. Nothing was imported.');
    }
    await tx.category.createMany({
      data: categories.map((row) => ({ ...row, createdAt: new Date(row.createdAt), updatedAt: new Date(row.updatedAt) })),
    });
    await tx.item.createMany({
      data: items.map((row) => ({ ...row, createdAt: new Date(row.createdAt), updatedAt: new Date(row.updatedAt) })),
    });
    await tx.stockMovement.createMany({
      data: movements.map((row) => ({ ...row, createdAt: new Date(row.createdAt) })),
    });
  });
  console.log(`Imported ${categories.length} categories, ${items.length} items, and ${movements.length} stock movements.`);
} finally {
  await prisma.$disconnect();
}
