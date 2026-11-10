import Image from 'next/image';
import Link from 'next/link';
import type { Category, Item } from '../../../src/types/inventory';
import LowStockBadge from './LowStockBadge';
import AdminItemActions from './admin-item-actions';

export default function ItemCard({ item, category, categories = [] }: { item: Item; category?: Category; categories?: Category[] }) {
  return (
    <article className="item-card">
      <div className="item-card-top">
        <Image src="/favicon.svg" alt="" width={42} height={42} />
        <LowStockBadge item={item} />
      </div>
      <p className="eyebrow">{category?.name ?? 'Uncategorized'}</p>
      <h2>{item.name}</h2>
      <p className="item-sku">SKU · {item.sku ?? 'Not assigned'}</p>
      <div className="item-card-stats">
        <span>
          <strong>{item.stock}</strong> units
        </span>
        <span>
          <strong>
            {item.price.toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}
          </strong>
        </span>
      </div>
      <AdminItemActions item={item} categories={categories} />
      <Link href={`/items/${encodeURIComponent(item.id)}`} className="text-link">
        View product <span aria-hidden="true">→</span>
      </Link>
    </article>
  );
}
