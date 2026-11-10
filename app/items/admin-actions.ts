'use server';

import { revalidatePath, revalidateTag } from 'next/cache';
import { prisma } from '../../lib/prisma';
import { requireAdmin } from '../../lib/auth';
import { editItemSchema } from '../../src/schemas/inventorySchemas';
import type { FormState } from './form-state';

function numberValue(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === 'string' && value.trim() ? Number(value) : Number.NaN;
}

export async function updateItemAction(itemId: string, _previousState: FormState, formData: FormData): Promise<FormState> {
  try { await requireAdmin(); } catch { return { message: 'Administrator access is required.' }; }
  const parsed = editItemSchema.safeParse({ name: formData.get('name'), sku: formData.get('sku'), categoryId: formData.get('categoryId'), price: numberValue(formData, 'price'), lowStockThreshold: numberValue(formData, 'lowStockThreshold') });
  if (!parsed.success) return { message: parsed.error.issues[0]?.message ?? 'Invalid product details.' };
  const [category, duplicate] = await Promise.all([
    prisma.category.findUnique({ where: { id: parsed.data.categoryId } }),
    prisma.item.findFirst({ where: { sku: parsed.data.sku, NOT: { id: itemId } } }),
  ]);
  if (!category) return { message: 'Please select a valid category.' };
  if (duplicate) return { message: 'This SKU already exists.' };
  try { await prisma.item.update({ where: { id: itemId }, data: parsed.data }); } catch { return { message: 'Failed to update product.' }; }
  revalidateTag('items', 'max');
  revalidatePath('/items');
  revalidatePath(`/items/${itemId}`);
  return { message: 'Product updated successfully.', success: true };
}

export async function deleteItemAction(itemId: string, _previousState: FormState, _formData: FormData): Promise<FormState> {
  try { await requireAdmin(); } catch { return { message: 'Administrator access is required.' }; }
  void _previousState;
  void _formData;
  try { await prisma.item.delete({ where: { id: itemId } }); } catch { return { message: 'Failed to delete product.' }; }
  revalidateTag('items', 'max');
  revalidatePath('/items');
  return { message: 'Product deleted successfully.', success: true };
}
