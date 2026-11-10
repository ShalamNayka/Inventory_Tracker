'use client';

import { useActionState, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import AdminOnly from '../../components/admin-only';
import { createCategoryAction } from '../actions';
import { emptyFormState } from '../../items/form-state';

function CategoryForm({ onSuccess }: { onSuccess: () => void }) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(createCategoryAction, emptyFormState);

  useEffect(() => {
    if (!state.message) return;
    window.dispatchEvent(new CustomEvent('inv_tracker_inventory_changed', { detail: { message: state.success ? 'Category added successfully.' : state.message, kind: state.success ? 'success' : 'error' } }));
    if (state.success) { router.refresh(); onSuccess(); }
  }, [onSuccess, router, state.message, state.success]);

  return <form action={formAction} className="product-form category-form"><label>Category name<input name="name" required maxLength={60} placeholder="e.g. Office supplies" /></label><label>Description<textarea name="description" maxLength={300} rows={3} placeholder="What belongs in this category?" /></label><label>Low-stock threshold<input name="lowStockThreshold" type="number" min="0" step="1" defaultValue="5" required /></label>{state.message && <p className={state.success ? 'form-message success-message' : 'form-message'} role="status">{state.message}</p>}<div className="form-actions"><button className="button button-primary" type="submit" disabled={pending}>{pending ? 'Saving…' : 'Add category'}</button><button className="button button-subtle" type="button" onClick={onSuccess}>Cancel</button></div></form>;
}

export default function AddCategoryModal() {
  const [open, setOpen] = useState(false);
  return <AdminOnly><button className="button button-primary" type="button" onClick={() => setOpen(true)}>＋ Add category</button>{open && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setOpen(false); }}><section className="admin-modal category-modal" role="dialog" aria-modal="true" aria-label="Add a category"><div className="admin-modal-header"><div><p className="eyebrow">Catalog management</p><h2>Add a category</h2><p className="modal-description">Create a department for organizing products.</p></div><button className="modal-close" type="button" onClick={() => setOpen(false)} aria-label="Close dialog">×</button></div><CategoryForm onSuccess={() => setOpen(false)} /></section></div>}</AdminOnly>;
}
