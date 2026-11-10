'use client';

import { startTransition, useActionState, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createPortal } from 'react-dom';
import AdminOnly from '../../components/admin-only';
import type { Category, Item } from '../../../src/types/inventory';
import { deleteItemAction, updateItemAction } from '../admin-actions';
import { emptyFormState } from '../form-state';
import StockMovementForm from './StockMovementForm';

function Modal({ title, children, onClose }: { title: string; children: React.ReactNode; onClose: () => void }) {
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = previousOverflow; };
  }, []);
  return createPortal(<div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><section className="admin-modal" role="dialog" aria-modal="true" aria-label={title}><div className="admin-modal-header"><div><p className="eyebrow">Admin control</p><h2>{title}</h2></div><button className="modal-close" type="button" onClick={onClose} aria-label="Close dialog">×</button></div>{children}</section></div>, document.body);
}

function EditForm({ item, categories, onClose }: { item: Item; categories: Category[]; onClose: () => void }) {
  const [state, action, pending] = useActionState(updateItemAction.bind(null, item.id), emptyFormState);
  const router = useRouter();
  useEffect(() => {
    if (!state.message) return;
    window.dispatchEvent(new CustomEvent('inv_tracker_inventory_changed', { detail: { message: state.message, kind: state.success ? 'success' : 'error' } }));
    if (state.success) { router.refresh(); onClose(); }
  }, [onClose, router, state.message, state.success]);
  return <form action={action} className="product-form admin-modal-form"><div className="form-grid"><label>Product name<input name="name" defaultValue={item.name} required maxLength={100} /></label><label>SKU code<input name="sku" defaultValue={item.sku ?? ''} required maxLength={50} /></label><label>Category<select name="categoryId" defaultValue={item.categoryId} required>{categories.map((category) => <option value={category.id} key={category.id}>{category.name}</option>)}</select></label><label>Unit price (₹)<input name="price" type="number" min="0.01" step="0.01" defaultValue={item.price} required /></label><label>Low-stock threshold<input name="lowStockThreshold" type="number" min="0" step="1" defaultValue={item.lowStockThreshold} required /></label></div>{state.message && <p className={state.success ? 'form-message success-message' : 'form-message'} role="status">{state.message}</p>}<div className="form-actions"><button className="button button-primary" type="submit" disabled={pending}>{pending ? 'Saving…' : 'Save changes'}</button><button className="button button-subtle" type="button" onClick={onClose}>Cancel</button></div></form>;
}

function AdminItemActionsContent({ item, categories }: { item: Item; categories: Category[] }) {
  const router = useRouter();
  const [modal, setModal] = useState<'edit' | 'stock' | null>(null);
  const [deleteState, deleteAction, deleting] = useActionState(deleteItemAction.bind(null, item.id), emptyFormState);
  useEffect(() => {
    if (!deleteState.message) return;
    window.dispatchEvent(new CustomEvent('inv_tracker_inventory_changed', { detail: { message: deleteState.success ? `${item.name} was deleted.` : deleteState.message, kind: deleteState.success ? 'success' : 'error' } }));
    if (deleteState.success) router.refresh();
  }, [deleteState.message, deleteState.success, item.name, router]);
  useEffect(() => {
    const closeAfterStock = () => setModal(null);
    window.addEventListener('inv_tracker_stock_succeeded', closeAfterStock);
    return () => window.removeEventListener('inv_tracker_stock_succeeded', closeAfterStock);
  }, []);
  const deleteProduct = () => {
    if (window.confirm(`Delete “${item.name}”? This also removes its stock history.`)) {
      startTransition(() => deleteAction(new FormData()));
    }
  };
  return <><div className="admin-action-bar"><button className="action-button action-edit" type="button" onClick={() => setModal('edit')}>✎ Edit</button><button className="action-button action-stock" type="button" onClick={() => setModal('stock')}>↕ Stock</button><button className="action-button action-delete" type="button" onClick={deleteProduct} disabled={deleting}>⌫ Delete</button></div>{deleteState.message && <p className={deleteState.success ? 'action-message success-message' : 'action-message'} role="status">{deleteState.message}</p>}{modal === 'edit' && <Modal title={`Edit ${item.name}`} onClose={() => setModal(null)}><EditForm item={item} categories={categories} onClose={() => setModal(null)} /></Modal>}{modal === 'stock' && <Modal title={`Adjust stock · ${item.name}`} onClose={() => setModal(null)}><StockMovementForm item={item} /></Modal>}</>;
}

export default function AdminItemActions({ item, categories }: { item: Item; categories: Category[] }) {
  return <AdminOnly><AdminItemActionsContent item={item} categories={categories} /></AdminOnly>;
}
