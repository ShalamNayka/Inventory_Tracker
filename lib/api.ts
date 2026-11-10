import type { Category, Item, StockMovement } from '../src/types/inventory';
import { prisma } from './prisma';

type ItemQuery = { search?: string; categoryId?: string; lowStock?: boolean; minPrice?: number; maxPrice?: number; page?: number; pageSize?: number };

function itemWhere(query: ItemQuery = {}) {
  const search = query.search?.trim();
  return {
    ...(query.categoryId ? { categoryId: query.categoryId } : {}),
    ...((query.minPrice !== undefined || query.maxPrice !== undefined) ? { price: { ...(query.minPrice !== undefined ? { gte: query.minPrice } : {}), ...(query.maxPrice !== undefined ? { lte: query.maxPrice } : {}) } } : {}),
    ...(search ? { OR: [{ name: { contains: search } }, { sku: { contains: search } }] } : {}),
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
  const items = await prisma.item.findMany({
    where: itemWhere(query),
    orderBy: [{ name: 'asc' }, { id: 'asc' }],
    ...(query.lowStock ? {} : { skip: (page - 1) * pageSize, take: pageSize }),
  });
  const filtered = query.lowStock ? items.filter((item) => item.stock <= item.lowStockThreshold).slice((page - 1) * pageSize, page * pageSize) : items;
  return filtered.map(toItem);
}

export async function getItemCount(query: ItemQuery = {}): Promise<number> {
  if (!query.lowStock) return prisma.item.count({ where: itemWhere(query) });
  const items = await prisma.item.findMany({ where: itemWhere(query), select: { stock: true, lowStockThreshold: true } });
  return items.filter((item) => item.stock <= item.lowStockThreshold).length;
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

