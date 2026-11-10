'use client';

import { useActionState, useEffect, useState } from 'react';
import Link from 'next/link';
import { createItemAction } from '../actions';
import { emptyFormState } from '../form-state';
import type { Category } from '../../../src/types/inventory';

export default function NewItemForm({ categories }: { categories: Category[] }) {
  const [state, formAction, isPending] = useActionState(createItemAction, emptyFormState);
  const [submittedProduct, setSubmittedProduct] = useState<{ name: string; stock: number; threshold: number } | null>(null);

  useEffect(() => {
    if (!state.success || !submittedProduct) return;
    const lowStock = submittedProduct.stock <= submittedProduct.threshold;
    window.dispatchEvent(new CustomEvent('inv_tracker_inventory_changed', {
      detail: {
        message: lowStock
          ? `${submittedProduct.name} was added with low stock.`
          : `${submittedProduct.name} was added successfully.`,
      },
    }));
  }, [state.success, submittedProduct]);

  return (
    <form action={formAction} className="product-form" onSubmit={(event) => {
      const form = event.currentTarget;
      setSubmittedProduct({
        name: String(new FormData(form).get('name') ?? ''),
        stock: Number(new FormData(form).get('stock')),
        threshold: Number(new FormData(form).get('lowStockThreshold')),
      });
    }}>
      {state.message && (
        <p className={state.success ? 'form-message success-message' : 'form-message'} role="status">
          {state.message}
        </p>
      )}
      <div className="form-grid">
        <label>
          Product name <span aria-hidden="true">*</span>
          <input name="name" required maxLength={100} />
          {state.errors?.name && <small className="field-error">{state.errors.name}</small>}
        </label>
        <label>
          SKU code <span aria-hidden="true">*</span>
          <input name="sku" required maxLength={50} />
          {state.errors?.sku && <small className="field-error">{state.errors.sku}</small>}
        </label>
        <label>
          Category <span aria-hidden="true">*</span>
          <select name="categoryId" required defaultValue="">
            <option value="" disabled>
              Select a category
            </option>
            {categories.map((category) => (
              <option value={category.id} key={category.id}>
                {category.name}
              </option>
            ))}
          </select>
          {state.errors?.categoryId && (
            <small className="field-error">{state.errors.categoryId}</small>
          )}
        </label>
        <label>
          Unit price (₹) <span aria-hidden="true">*</span>
          <input name="price" type="number" min="0.01" step="0.01" required />
          {state.errors?.price && <small className="field-error">{state.errors.price}</small>}
        </label>
        <label>
          Initial stock <span aria-hidden="true">*</span>
          <input name="stock" type="number" min="0" step="1" required />
          {state.errors?.stock && <small className="field-error">{state.errors.stock}</small>}
        </label>
        <label>
          Low-stock threshold <span aria-hidden="true">*</span>
          <input name="lowStockThreshold" type="number" min="0" step="1" required />
          {state.errors?.lowStockThreshold && (
            <small className="field-error">{state.errors.lowStockThreshold}</small>
          )}
        </label>
      </div>
      <div className="form-actions">
        <button type="submit" className="button button-primary" disabled={isPending}>
          {isPending ? 'Saving product…' : 'Add product'}
        </button>
        <Link href="/items" className="button button-subtle">
          Cancel
        </Link>
      </div>
    </form>
  );
}
