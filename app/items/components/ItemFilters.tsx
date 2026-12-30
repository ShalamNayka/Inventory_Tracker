'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useState, useTransition, type FormEvent } from 'react';
import type { Category } from '../../../src/types/inventory';
import { useLanguage } from '../../components/language-context';

export default function ItemFilters({
  categories,
  initialQuery,
  initialCategory,
  initialLowStock,
  initialMinPrice,
  initialMaxPrice,
  initialSort,
}: {
  categories: Category[];
  initialQuery: string;
  initialCategory: string;
  initialLowStock: boolean;
  initialMinPrice: string;
  initialMaxPrice: string;
  initialSort: string;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);
  const [lowStock, setLowStock] = useState(initialLowStock);
  const [minPrice, setMinPrice] = useState(initialMinPrice);
  const [maxPrice, setMaxPrice] = useState(initialMaxPrice);
  const [sort, setSort] = useState(initialSort);
  const [priceError, setPriceError] = useState('');
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { t } = useLanguage();

  function applyFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const min = minPrice.trim() ? Number(minPrice) : undefined;
    const max = maxPrice.trim() ? Number(maxPrice) : undefined;
    if ((min !== undefined && (!Number.isFinite(min) || min < 0)) || (max !== undefined && (!Number.isFinite(max) || max < 0)) || (min !== undefined && max !== undefined && min > max)) {
      setPriceError(t('priceRangeError'));
      return;
    }
    setPriceError('');
    const params = new URLSearchParams(searchParams.toString());
    if (query.trim()) params.set('q', query.trim());
    else params.delete('q');
    if (category) params.set('category', category);
    else params.delete('category');
    if (lowStock) params.set('lowStock', 'true');
    else params.delete('lowStock');
    if (minPrice.trim()) params.set('minPrice', minPrice.trim());
    else params.delete('minPrice');
    if (maxPrice.trim()) params.set('maxPrice', maxPrice.trim());
    else params.delete('maxPrice');
    if (sort) params.set('sort', sort);
    else params.delete('sort');
    params.delete('page');
    startTransition(() => router.push(`${pathname}?${params.toString()}`));
  }

  function clearFilters() {
    setQuery('');
    setCategory('');
    setLowStock(false);
    setMinPrice('');
    setMaxPrice('');
    setSort('');
    setPriceError('');
    startTransition(() => router.push(pathname));
  }

  return (
    <form className="filters-panel" onSubmit={applyFilters}>
      <label className="filter-field">
        <span>{t('searchProducts')}</span>
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Name or SKU"
        />
      </label>
      <label className="filter-field">
        <span>{t('minPrice')}</span>
        <input type="number" min="0" step="0.01" value={minPrice} onChange={(event) => setMinPrice(event.target.value)} placeholder="₹100" />
      </label>
      <label className="filter-field">
        <span>{t('maxPrice')}</span>
        <input type="number" min="0" step="0.01" value={maxPrice} onChange={(event) => setMaxPrice(event.target.value)} placeholder="₹500" />
      </label>
      <label className="filter-field">
        <span>{t('categories')}</span>
        <select value={category} onChange={(event) => setCategory(event.target.value)}>
          <option value="">{t('allCategories')}</option>
          {categories.map((item) => (
            <option value={item.id} key={item.id}>
              {item.name}
            </option>
          ))}
        </select>
      </label>
      <label className="filter-field">
        <span>Sort by stock</span>
        <select value={sort} onChange={(event) => setSort(event.target.value)}>
          <option value="">Default</option>
          <option value="stock-asc">Lowest stock first</option>
          <option value="stock-desc">Highest stock first</option>
        </select>
      </label>
      <label className="check-filter">
        <input
          type="checkbox"
          checked={lowStock}
          onChange={(event) => setLowStock(event.target.checked)}
        />
        {t('lowStockOnly')}
      </label>
      <div className="filter-actions">
        <button type="submit" className="button button-primary" disabled={isPending}>
          {isPending ? 'Loading…' : t('applyFilters')}
        </button>
        <button type="button" className="button button-subtle" onClick={clearFilters} disabled={isPending}>
          {t('clear')}
        </button>
      </div>
      {priceError && <p className="filter-error" role="alert">{priceError}</p>}
    </form>
  );
}
