import Link from 'next/link';
import { getItems, getStockMovements } from '../../lib/api';
import { requirePageSession } from '../../lib/auth';

export const dynamic = 'force-dynamic';

export default async function StockHistoryPage() {
  await requirePageSession();
  const [items, movements] = await Promise.all([getItems({ page: 1, pageSize: 100 }), getStockMovements()]);
  return <div className="page"><div className="page-header"><div><h1 className="page-title">Stock History</h1><p className="page-sub">Every stock adjustment recorded by the inventory system.</p></div><Link href="/items" className="btn-secondary">← Browse Inventory</Link></div><section className="overview-card table-wrap"><table><thead><tr><th>Product</th><th>Type</th><th>Quantity</th><th>Reason</th><th>Date</th></tr></thead><tbody>{movements.map((movement) => <tr key={movement.id}><td><Link href={`/items/${movement.itemId}`} className="text-link">{items.find((item) => item.id === movement.itemId)?.name ?? 'Unknown item'}</Link></td><td><span className={`badge ${movement.type === 'IN' ? 'badge-success' : 'badge-danger'}`}>{movement.type === 'IN' ? 'Stock In' : 'Stock Out'}</span></td><td>{movement.quantity}</td><td>{movement.reason}</td><td>{new Date(movement.createdAt).toLocaleString('en-IN')}</td></tr>)}</tbody></table>{movements.length === 0 && <p className="text-muted">No movement history yet.</p>}</section></div>;
}
