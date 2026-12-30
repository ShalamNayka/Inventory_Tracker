import { Suspense } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import LowStockBadge from '../components/LowStockBadge';
import StockHistory from '../components/StockHistory';
import StockMovementForm from '../components/StockMovementForm';
import { getCategories, getItem } from '../../../lib/api';
import { requirePageSession } from '../../../lib/auth';
import AdminOnly from '../../components/admin-only';

export const dynamic = 'force-dynamic';

export default async function ItemDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requirePageSession();
  const { id } = await params;
  const [item, categories] = await Promise.all([getItem(id), getCategories()]);
  if (!item) notFound();

  const category = categories.find((entry) => entry.id === item.categoryId);

  return (
    <div className="page-stack">
      <div className="breadcrumb">
        <Link href="/items">Inventory</Link>
        <span aria-hidden="true">/</span>
        <span>{item.name}</span>
      </div>
      <section className="detail-hero panel">
        <div className="detail-copy">
          <p className="eyebrow">{category?.name ?? 'Uncategorized'}</p>
          <div className="detail-title-row">
            <h1>{item.name}</h1>
            <LowStockBadge item={item} />
          </div>
          <p className="item-sku">SKU · {item.sku ?? 'Not assigned'}</p>
          <div className="detail-stats">
            <div>
              <span>Available stock</span>
              <strong>{item.stock} units</strong>
            </div>
            <div>
              <span>Low-stock threshold</span>
              <strong>{item.lowStockThreshold} units</strong>
            </div>
            <div>
              <span>Unit price</span>
              <strong>
                {item.price.toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}
              </strong>
            </div>
          </div>
        </div>
        <div className="detail-mark" aria-hidden="true">
          📦
        </div>
      </section>
      <AdminOnly fallback={<p className="muted-copy">Stock adjustments are available to admin accounts only.</p>}>
        <StockMovementForm item={item} />
      </AdminOnly>
      <Suspense
        fallback={
          <section className="detail-section panel" role="status">
            Loading movement history…
          </section>
        }
      >
        <StockHistory itemId={item.id} />
      </Suspense>
    </div>
  );
}
