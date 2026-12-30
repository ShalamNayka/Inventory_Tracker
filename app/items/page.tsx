import Link from 'next/link';
import ItemCard from './components/ItemCard';
import ItemFilters from './components/ItemFilters';
import AddProductModal from './components/add-product-modal';
import PageSizeSelect from './components/PageSizeSelect';
import PaginationControls from './components/PaginationControls';
import { getCategories, getItemCount, getItems } from '../../lib/api';
import { requirePageSession } from '../../lib/auth';

export const dynamic = 'force-dynamic';

type ItemsSearchParams = Promise<{
  q?: string;
  category?: string;
  lowStock?: string;
  minPrice?: string;
  maxPrice?: string;
  sort?: string;
  page?: string;
  pageSize?: string;
}>;

export default async function ItemsPage({ searchParams }: { searchParams: ItemsSearchParams }) {
  await requirePageSession();
  const [params, categories] = await Promise.all([searchParams, getCategories()]);
  const query = params.q?.trim().toLowerCase() ?? '';
  const categoryFilter = params.category?.trim().toLowerCase() ?? '';
  const lowStockOnly = params.lowStock === 'true';
  const parsedMinPrice = params.minPrice === undefined ? undefined : Number(params.minPrice);
  const parsedMaxPrice = params.maxPrice === undefined ? undefined : Number(params.maxPrice);
  const minPrice = parsedMinPrice !== undefined && Number.isFinite(parsedMinPrice) && parsedMinPrice >= 0 ? parsedMinPrice : undefined;
  const maxPrice = parsedMaxPrice !== undefined && Number.isFinite(parsedMaxPrice) && parsedMaxPrice >= 0 ? parsedMaxPrice : undefined;
  const sort = params.sort === 'stock-desc' ? 'stock-desc' : params.sort === 'stock-asc' ? 'stock-asc' : undefined;
  const pageSizeOptions = [4, 5, 6, 8, 10];
  const requestedPageSize = Number(params.pageSize ?? '5');
  const pageSize = pageSizeOptions.includes(requestedPageSize) ? requestedPageSize : 5;
  const requestedPage = Math.max(1, Number(params.page ?? '1') || 1);
  const selectedCategory = categories.find(
    (category) =>
      category.id.trim().toLowerCase() === categoryFilter ||
      category.name.trim().toLowerCase() === categoryFilter,
  );
  const [totalItems, lowStockCount] = await Promise.all([
    selectedCategory || !categoryFilter
      ? getItemCount({ search: query, categoryId: selectedCategory?.id, lowStock: lowStockOnly, minPrice, maxPrice })
      : Promise.resolve(0),
    getItemCount({ lowStock: true }),
  ]);
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const page = Math.min(requestedPage, totalPages);
  const items = selectedCategory || !categoryFilter
    ? await getItems({ search: query, categoryId: selectedCategory?.id, lowStock: lowStockOnly, minPrice, maxPrice, sort, page, pageSize })
    : [];
  const filteredItems = items;
  const queryString = (nextPage: number, nextPageSize = pageSize) => {
    const next = new URLSearchParams();
    if (params.q) next.set('q', params.q);
    if (params.category) next.set('category', params.category);
    if (params.lowStock === 'true') next.set('lowStock', 'true');
    if (params.minPrice) next.set('minPrice', params.minPrice);
    if (params.maxPrice) next.set('maxPrice', params.maxPrice);
    if (sort) next.set('sort', sort);
    next.set('pageSize', String(nextPageSize));
    next.set('page', String(nextPage));
    return `?${next.toString()}`;
  };

  const legacyPagination = false;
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
        <AddProductModal categories={categories} />
      </section>

      <section className="summary-grid" aria-label="Inventory summary">
        <article className="summary-card">
          <span>Total products</span>
          <strong>{totalItems}</strong>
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
        initialMinPrice={params.minPrice ?? ''}
        initialMaxPrice={params.maxPrice ?? ''}
        initialSort={sort ?? ''}
      />

      <section className="results-section" aria-label="Product results">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Catalog</p>
            <h2>{totalItems} products</h2>
          </div>
        </div>
        {filteredItems.length > 0 ? (
          <div className="item-grid">
            {filteredItems.map((item) => (
              <ItemCard
                key={item.id}
                item={item}
                category={categories.find((category) => category.id === item.categoryId)}
                categories={categories}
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
        <p className="pagination-summary">Showing {totalItems === 0 ? 0 : (page - 1) * pageSize + 1}–{Math.min(page * pageSize, totalItems)} of {totalItems} products</p>
        <div className="pagination-row">
          <PageSizeSelect pageSize={pageSize} options={pageSizeOptions} hrefs={Object.fromEntries(pageSizeOptions.map((option) => [option, queryString(1, option)]))} />
          <PaginationControls page={page} totalPages={totalPages} previousHref={queryString(Math.max(1, page - 1))} nextHref={queryString(Math.min(totalPages, page + 1))} pageHrefs={Array.from({ length: totalPages }, (_, index) => queryString(index + 1))} />
        </div>
        {legacyPagination && <nav className="pagination" aria-label="Product pages">
          {page > 1 && <Link className="text-link" href={queryString(page - 1)}>← Previous</Link>}
          <span className="muted-copy">Page {page}</span>
          {filteredItems.length === 6 && <Link className="text-link" href={queryString(page + 1)}>Next →</Link>}
        </nav>}
      </section>
    </div>
  );
}
