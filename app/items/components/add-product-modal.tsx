'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Category } from '../../../src/types/inventory';
import AdminOnly from '../../components/admin-only';
import NewItemForm from './NewItemForm';

export default function AddProductModal({ categories }: { categories: Category[] }) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const handleSuccess = useCallback(() => { setOpen(false); router.refresh(); }, [router]);
  useEffect(() => {
    window.addEventListener('inv_tracker_product_created', handleSuccess);
    return () => window.removeEventListener('inv_tracker_product_created', handleSuccess);
  }, [handleSuccess]);
  return <AdminOnly><button className="button button-primary" type="button" onClick={() => setOpen(true)}>＋ Add product</button>{open && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setOpen(false); }}><section className="admin-modal add-product-modal" role="dialog" aria-modal="true" aria-label="Add a product"><div className="admin-modal-header"><div><p className="eyebrow">Catalog management</p><h2>Add a product</h2><p className="modal-description">Create a product and set its opening stock.</p></div><button className="modal-close" type="button" onClick={() => setOpen(false)} aria-label="Close dialog">×</button></div><NewItemForm categories={categories} /></section></div>}</AdminOnly>;
}
