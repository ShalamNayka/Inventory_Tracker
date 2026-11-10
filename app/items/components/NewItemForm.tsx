/* eslint-disable react-hooks/set-state-in-effect */
'use client';

import { startTransition, useActionState, useEffect, useState } from 'react';
import Link from 'next/link';
import { createItemAction } from '../actions';
import { createCategoryAction } from '../../categories/actions';
import { emptyFormState } from '../form-state';
import type { Category } from '../../../src/types/inventory';

function InlineCategoryCreator({ onCreated }: { onCreated: (category: { id: string; name: string }) => void }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [lowStockThreshold, setLowStockThreshold] = useState('5');
  const [state, formAction, pending] = useActionState(createCategoryAction, emptyFormState);
  useEffect(() => {
    if (!state.message) return;
    window.dispatchEvent(new CustomEvent('inv_tracker_inventory_changed', { detail: { message: state.success ? 'Category added successfully.' : state.message, kind: state.success ? 'success' : 'error' } }));
    if (state.success && state.createdCategory) {
      onCreated(state.createdCategory);
      setOpen(false);
    }
  }, [onCreated, state.createdCategory, state.message, state.success]);
  function saveCategory() {
    const data = new FormData();
    data.set('name', name);
    data.set('lowStockThreshold', lowStockThreshold);
    startTransition(() => formAction(data));
  }

  return <div className="inline-category-creator"><button type="button" className="text-link inline-category-button" onClick={() => setOpen((value) => !value)}>＋ Add category</button>{open && <div className="inline-category-panel"><input value={name} onChange={(event) => setName(event.target.value)} required maxLength={60} placeholder="Category name" aria-label="New category name" /><input value={lowStockThreshold} onChange={(event) => setLowStockThreshold(event.target.value)} type="number" min="0" step="1" required aria-label="New category low-stock threshold" /><button type="button" className="button button-primary" onClick={saveCategory} disabled={pending}>{pending ? 'Saving…' : 'Save'}</button>{state.message && <small className={state.success ? 'success-message' : 'field-error'}>{state.message}</small>}</div>}</div>;
}

export default function NewItemForm({ categories, onSuccess }: { categories: Category[]; onSuccess?: () => void }) {
  const [state, formAction, isPending] = useActionState(createItemAction, emptyFormState);
  const [availableCategories, setAvailableCategories] = useState(categories);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [submittedProduct, setSubmittedProduct] = useState<{ name: string; stock: number; threshold: number } | null>(null);

  useEffect(() => {
    if (!state.message || !submittedProduct) return;
    const lowStock = submittedProduct.stock <= submittedProduct.threshold;
    window.dispatchEvent(new CustomEvent('inv_tracker_inventory_changed', {
      detail: {
        message: state.success
          ? lowStock ? `${submittedProduct.name} was added with low stock.` : `${submittedProduct.name} was added successfully.`
          : state.message,
        kind: state.success ? 'success' : 'error',
      },
    }));
    if (state.success) {
      window.dispatchEvent(new Event('inv_tracker_product_created'));
      onSuccess?.();
    }
  }, [onSuccess, state.message, state.success, submittedProduct]);

  return (
    <form action={formAction} className="product-form" onSubmit={(event) => {
      const form = event.currentTarget;
      const data = new FormData(form);
      setSubmittedProduct({
        name: String(data.get('name') ?? ''),
        stock: Number(data.get('stock')),
        threshold: Number(data.get('lowStockThreshold')),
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
          <select name="categoryId" required value={selectedCategory} onChange={(event) => setSelectedCategory(event.target.value)}>
            <option value="" disabled>
              Select a category
            </option>
            {availableCategories.map((category) => (
              <option value={category.id} key={category.id}>
                {category.name}
              </option>
            ))}
          </select>
          <InlineCategoryCreator onCreated={(category) => { setAvailableCategories((current) => [...current, category]); setSelectedCategory(category.id); }} />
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
