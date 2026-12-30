import Link from 'next/link';
import NewItemForm from '../components/NewItemForm';
import { getCategories } from '../../../lib/api';
import { requirePageSession } from '../../../lib/auth';
import AdminOnly from '../../components/admin-only';

export const dynamic = 'force-dynamic';

export default async function NewItemPage() {
  await requirePageSession();
  const categories = await getCategories();

  return (
    <div className="page-stack narrow-page">
      <div className="breadcrumb">
        <Link href="/items">Inventory</Link>
        <span aria-hidden="true">/</span>
        <span>New product</span>
      </div>
      <section className="page-heading">
        <div>
          <p className="eyebrow">Catalog management</p>
          <h1>Add a product</h1>
          <p className="page-description">
            Enter product details and starting stock. SKU codes must be unique.
          </p>
        </div>
      </section>
      <section className="panel">
        <AdminOnly fallback={<p className="muted-copy">Viewer accounts have read-only access. Sign in as an admin to add products.</p>}>
          <NewItemForm categories={categories} />
        </AdminOnly>
      </section>
    </div>
  );
}
