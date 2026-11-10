'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import type { Category } from '../../../src/types/inventory';
import { useLanguage } from '../../components/language-context';

export default function ItemFilters({
  categories,
  initialQuery,
  initialCategory,
  initialLowStock,
}: {
  categories: Category[];
  initialQuery: string;
  initialCategory: string;
  initialLowStock: boolean;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);
  const [lowStock, setLowStock] = useState(initialLowStock);
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { t } = useLanguage();

  function applyFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const params = new URLSearchParams(searchParams.toString());
    if (query.trim()) params.set('q', query.trim());
    else params.delete('q');
    if (category) params.set('category', category);
    else params.delete('category');
    if (lowStock) params.set('lowStock', 'true');
    else params.delete('lowStock');
    params.delete('page');
    router.push(`${pathname}?${params.toString()}`);
  }

  function clearFilters() {
    setQuery('');
    setCategory('');
    setLowStock(false);
    router.push(pathname);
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
      <label className="check-filter">
        <input
          type="checkbox"
          checked={lowStock}
          onChange={(event) => setLowStock(event.target.checked)}
        />
        {t('lowStockOnly')}
      </label>
      <div className="filter-actions">
        <button type="submit" className="button button-primary">
          {t('applyFilters')}
        </button>
        <button type="button" className="button button-subtle" onClick={clearFilters}>
          {t('clear')}
        </button>
      </div>
    </form>
  );
}
