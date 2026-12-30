'use server';

import { revalidatePath, revalidateTag } from 'next/cache';
import { prisma } from '../../lib/prisma';
import { requireAdmin } from '../../lib/auth';
import { itemSchema, stockMovementFormSchema } from '../../src/schemas/inventorySchemas';
import type { FormState } from './form-state';

function formNumber(formData: FormData, key: string): number {
  const value = formData.get(key);
  return typeof value === 'string' && value.trim() !== '' ? Number(value) : Number.NaN;
}

export async function createItemAction(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  try { await requireAdmin(); } catch { return { message: 'Administrator access is required.' }; }
  const parsed = itemSchema.safeParse({
    name: formData.get('name'),
    sku: formData.get('sku'),
    categoryId: formData.get('categoryId'),
    price: formNumber(formData, 'price'),
    stock: formNumber(formData, 'stock'),
    lowStockThreshold: formNumber(formData, 'lowStockThreshold'),
  });

  if (!parsed.success) return { message: parsed.error.issues[0]?.message ?? 'Invalid item.' };

  const category = await prisma.category.findUnique({ where: { id: parsed.data.categoryId } });
  if (!category) {
    return {
      message: 'Please select a valid category.',
      errors: { categoryId: 'Please select a valid category' },
    };
  }
  const duplicate = await prisma.item.findFirst({ where: { sku: parsed.data.sku } });
  if (duplicate) {
    return {
      message: 'This SKU already exists.',
      errors: { sku: 'This SKU already exists' },
    };
  }

  try {
    await prisma.item.create({ data: { id: crypto.randomUUID(), ...parsed.data } });
  } catch {
    return { message: 'Failed to create product.' };
  }

  revalidateTag('items', 'max');
  revalidatePath('/items');
  return { message: 'Product created successfully.', success: true };
}

export async function stockMovementAction(
  itemId: string,
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  try { await requireAdmin(); } catch { return { message: 'Administrator access is required.' }; }
  const parsed = stockMovementFormSchema.safeParse({
    type: formData.get('type'),
    quantity: formNumber(formData, 'quantity'),
    reason: formData.get('reason'),
  });
  if (!parsed.success) {
    return { message: parsed.error.issues[0]?.message ?? 'Invalid stock movement.' };
  }

  try {
    await prisma.$transaction(async (tx) => {
      const { type, quantity } = parsed.data;
      // Check and change stock in one statement so simultaneous movements cannot overwrite each other.
      const updated = await tx.item.updateMany({
        where: { id: itemId, ...(type === 'OUT' ? { stock: { gte: quantity } } : {}) },
        data: { stock: type === 'IN' ? { increment: quantity } : { decrement: quantity } },
      });
      if (updated.count === 0) {
        const item = await tx.item.findUnique({ where: { id: itemId } });
        if (!item) throw new Error('This product no longer exists.');
        throw new Error(`Cannot remove ${quantity} units; only ${item.stock} are available.`);
      }
      await tx.stockMovement.create({
        data: {
          id: crypto.randomUUID(),
          itemId,
          type: parsed.data.type,
          quantity: parsed.data.quantity,
          reason: parsed.data.reason,
        },
      });
    });
  } catch (error) {
    return { message: error instanceof Error && error.message.startsWith('Cannot remove') ? error.message : 'Failed to save stock movement.' };
  }

  revalidateTag('items', 'max');
  revalidatePath('/items');
  revalidatePath(`/items/${itemId}`);
  return { message: 'Stock movement recorded successfully.', success: true };
}

