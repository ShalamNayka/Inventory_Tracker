import Link from 'next/link';
import { getCategories, getItems } from '../../lib/api';
import { requirePageSession } from '../../lib/auth';
import AddCategoryModal from './components/add-category-modal';

export const dynamic = 'force-dynamic';

export default async function CategoriesPage() {
  await requirePageSession();
  const [categories, items] = await Promise.all([getCategories(), getItems({ page: 1, pageSize: 100 })]);
  return <div className="page"><div className="page-header"><div><h1 className="page-title">Categories</h1><p className="page-sub">Organize products and monitor stock by department.</p></div><div className="page-header-actions"><AddCategoryModal /><Link href="/items" className="btn-secondary">View inventory</Link></div></div>{categories.length === 0 ? <section className="state-card" aria-live="polite"><h2>No categories yet</h2><p>Create a category before adding products.</p></section> : <div className="category-grid">{categories.map((category) => { const categoryItems = items.filter((item) => item.categoryId === category.id); const units = categoryItems.reduce((sum, item) => sum + item.stock, 0); return <article className="overview-card" key={category.id}><div className="card-header"><div><h2>{category.name}</h2><p className="card-sub">{categoryItems.length} products</p></div><span className="badge badge-info">{units} units</span></div><p className="text-muted">{category.description || 'No category description provided.'}</p><p className="category-count">Low-stock threshold: {category.lowStockThreshold ?? 0} units</p></article>; })}</div>}</div>;
}
