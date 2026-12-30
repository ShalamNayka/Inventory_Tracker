import type { Category, Item, StockMovement } from '../src/types/inventory';
import { Prisma } from '../generated/prisma/client';
import { prisma } from './prisma';

type ItemQuery = { search?: string; categoryId?: string; lowStock?: boolean; minPrice?: number; maxPrice?: number; sort?: 'stock-asc' | 'stock-desc'; page?: number; pageSize?: number };

function lowStockConditions(query: ItemQuery) {
  const conditions: Prisma.Sql[] = [Prisma.sql`"stock" <= "lowStockThreshold"`];
  const search = query.search?.trim();
  if (query.categoryId) conditions.push(Prisma.sql`"categoryId" = ${query.categoryId}`);
  if (query.minPrice !== undefined) conditions.push(Prisma.sql`"price" >= ${query.minPrice}`);
  if (query.maxPrice !== undefined) conditions.push(Prisma.sql`"price" <= ${query.maxPrice}`);
  if (search) {
    const pattern = `%${search.replace(/[\\%_]/g, '\\$&')}%`;
    conditions.push(Prisma.sql`("name" ILIKE ${pattern} ESCAPE '\\' OR "sku" ILIKE ${pattern} ESCAPE '\\')`);
  }
  return Prisma.join(conditions, ' AND ');
}

function itemWhere(query: ItemQuery = {}) {
  const search = query.search?.trim();
  return {
    ...(query.categoryId ? { categoryId: query.categoryId } : {}),
    ...((query.minPrice !== undefined || query.maxPrice !== undefined) ? { price: { ...(query.minPrice !== undefined ? { gte: query.minPrice } : {}), ...(query.maxPrice !== undefined ? { lte: query.maxPrice } : {}) } } : {}),
    ...(search ? { OR: [{ name: { contains: search, mode: 'insensitive' as const } }, { sku: { contains: search, mode: 'insensitive' as const } }] } : {}),
  };
}

function toItem(item: { id: string; name: string; sku: string | null; categoryId: string; price: number; stock: number; lowStockThreshold: number }): Item {
  return { ...item, sku: item.sku ?? undefined };
}

function toCategory(category: { id: string; name: string; description: string | null; lowStockThreshold: number | null }): Category {
  return { ...category, description: category.description ?? undefined, lowStockThreshold: category.lowStockThreshold ?? undefined };
}

function toMovement(movement: { id: string; itemId: string; type: 'IN' | 'OUT'; quantity: number; reason: string; createdAt: Date }): StockMovement {
  return { ...movement, createdAt: movement.createdAt.toISOString() };
}

export async function getItems(query: ItemQuery = {}): Promise<Item[]> {
  const page = Math.max(1, query.page ?? 1);
  const pageSize = Math.min(100, Math.max(1, query.pageSize ?? 25));
  if (query.lowStock) {
    const orderBy = query.sort === 'stock-desc'
      ? Prisma.sql`"stock" DESC, "name" ASC, "id" ASC`
      : query.sort === 'stock-asc'
        ? Prisma.sql`"stock" ASC, "name" ASC, "id" ASC`
        : Prisma.sql`"name" ASC, "id" ASC`;
    const items = await prisma.$queryRaw<Array<{ id: string; name: string; sku: string | null; categoryId: string; price: number; stock: number; lowStockThreshold: number }>>(Prisma.sql`SELECT "id", "name", "sku", "categoryId", "price", "stock", "lowStockThreshold" FROM "Item" WHERE ${lowStockConditions(query)} ORDER BY ${orderBy} LIMIT ${pageSize} OFFSET ${(page - 1) * pageSize}`);
    return items.map(toItem);
  }
  const items = await prisma.item.findMany({
    where: itemWhere(query),
    orderBy: query.sort
      ? [{ stock: query.sort === 'stock-asc' ? 'asc' : 'desc' }, { name: 'asc' }, { id: 'asc' }]
      : [{ name: 'asc' }, { id: 'asc' }],
    ...(query.lowStock ? {} : { skip: (page - 1) * pageSize, take: pageSize }),
  });
  return items.map(toItem);
}

export async function getItemCount(query: ItemQuery = {}): Promise<number> {
  if (!query.lowStock) return prisma.item.count({ where: itemWhere(query) });
  const result = await prisma.$queryRaw<Array<{ count: number | bigint }>>(Prisma.sql`SELECT COUNT(*) AS "count" FROM "Item" WHERE ${lowStockConditions(query)}`);
  return Number(result[0]?.count ?? 0);
}

export async function getItem(id: string): Promise<Item | null> {
  const item = await prisma.item.findUnique({ where: { id } });
  return item ? toItem(item) : null;
}

export async function getCategories(): Promise<Category[]> {
  const categories = await prisma.category.findMany({ orderBy: [{ name: 'asc' }, { id: 'asc' }] });
  return categories.map(toCategory);
}

export async function getStockMovements(itemId?: string): Promise<StockMovement[]> {
  const movements = await prisma.stockMovement.findMany({ where: itemId ? { itemId } : undefined, orderBy: [{ createdAt: 'desc' }, { id: 'desc' }] });
  return movements.map(toMovement);
}

