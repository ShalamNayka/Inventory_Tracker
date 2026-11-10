import Link from 'next/link';
import ItemCard from './components/ItemCard';
import ItemFilters from './components/ItemFilters';
import AdminLink from '../components/admin-link';
import { getCategories, getItems } from '../../lib/api';

export const dynamic = 'force-dynamic';

type ItemsSearchParams = Promise<{
  q?: string;
  category?: string;
  lowStock?: string;
  page?: string;
}>;

export default async function ItemsPage({ searchParams }: { searchParams: ItemsSearchParams }) {
  const [params, categories] = await Promise.all([searchParams, getCategories()]);
  const query = params.q?.trim().toLowerCase() ?? '';
  const categoryFilter = params.category?.trim().toLowerCase() ?? '';
  const lowStockOnly = params.lowStock === 'true';
  const page = Math.max(1, Number(params.page ?? '1') || 1);
  const selectedCategory = categories.find(
    (category) =>
      category.id.trim().toLowerCase() === categoryFilter ||
      category.name.trim().toLowerCase() === categoryFilter,
  );
  const [items, lowStockItems] = await Promise.all([
    selectedCategory || !categoryFilter
      ? getItems({ search: query, categoryId: selectedCategory?.id, lowStock: lowStockOnly, page, pageSize: 6 })
      : Promise.resolve([]),
    getItems({ lowStock: true, page: 1, pageSize: 100 }),
  ]);
  const filteredItems = items;
  const lowStockCount = lowStockItems.length;
  const queryString = (nextPage: number) => {
    const next = new URLSearchParams();
    if (params.q) next.set('q', params.q);
    if (params.category) next.set('category', params.category);
    if (params.lowStock === 'true') next.set('lowStock', 'true');
    next.set('page', String(nextPage));
    return `?${next.toString()}`;
  };

  return (
    <div className="page-stack">
      <section className="page-heading">
        <div>
          <p className="eyebrow">Inventory workspace</p>
          <h1>Products</h1>
          <p className="page-description">
            Track stock levels, browse products, and review inventory health.
          </p>
        </div>
        <AdminLink className="button button-primary" href="/items/new">
          + Add product
        </AdminLink>
      </section>

      <section className="summary-grid" aria-label="Inventory summary">
        <article className="summary-card">
          <span>Total products</span>
          <strong>{items.length}</strong>
        </article>
        <article className="summary-card">
          <span>Low stock</span>
          <strong>{lowStockCount}</strong>
        </article>
        <article className="summary-card">
          <span>Categories</span>
          <strong>{categories.length}</strong>
        </article>
      </section>

      <ItemFilters
        categories={categories}
        initialQuery={params.q ?? ''}
        initialCategory={selectedCategory?.id ?? ''}
        initialLowStock={lowStockOnly}
      />

      <section className="results-section" aria-label="Product results">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Catalog</p>
            <h2>{filteredItems.length} products</h2>
          </div>
        </div>
        {filteredItems.length > 0 ? (
          <div className="item-grid">
            {filteredItems.map((item) => (
              <ItemCard
                key={item.id}
                item={item}
                category={categories.find((category) => category.id === item.categoryId)}
              />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <span className="empty-icon" aria-hidden="true">
              📦
            </span>
            <h2>No products found</h2>
            <p>Try changing your search or filters, or add a new product.</p>
          </div>
        )}
        <nav className="pagination" aria-label="Product pages">
          {page > 1 && <Link className="text-link" href={queryString(page - 1)}>← Previous</Link>}
          <span className="muted-copy">Page {page}</span>
          {filteredItems.length === 6 && <Link className="text-link" href={queryString(page + 1)}>Next →</Link>}
        </nav>
      </section>
    </div>
  );
}
