'use server';

import { revalidatePath, revalidateTag } from 'next/cache';
import { prisma } from '../../lib/prisma';
import { requireAdmin } from '../../lib/auth';
import { categorySchema } from '../../src/schemas/inventorySchemas';
import type { FormState } from '../items/form-state';

function numberValue(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === 'string' && value.trim() ? Number(value) : Number.NaN;
}

export async function createCategoryAction(_previousState: FormState, formData: FormData): Promise<FormState> {
  try { await requireAdmin(); } catch { return { message: 'Administrator access is required.' }; }
  const parsed = categorySchema.safeParse({
    name: formData.get('name'),
    description: formData.get('description') ?? '',
    lowStockThreshold: numberValue(formData, 'lowStockThreshold'),
  });
  if (!parsed.success) return { message: parsed.error.issues[0]?.message ?? 'Invalid category details.' };

  const id = crypto.randomUUID();
  try {
    await prisma.category.create({
      data: {
        id,
        name: parsed.data.name,
        description: parsed.data.description || null,
        lowStockThreshold: parsed.data.lowStockThreshold,
      },
    });
  } catch (error) {
    return { message: error instanceof Error && error.message.includes('Unique constraint') ? 'A category with this name already exists.' : 'Failed to create category.' };
  }

  revalidateTag('items', 'max');
  revalidatePath('/categories');
  revalidatePath('/items');
  revalidatePath('/');
  return { message: 'Category created successfully.', success: true, createdCategory: { id, name: parsed.data.name } };
}
