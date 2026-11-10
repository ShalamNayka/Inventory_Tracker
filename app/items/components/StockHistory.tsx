import type { StockMovement } from '../../../src/types/inventory';
import { getStockMovements } from '../../../lib/api';

export default async function StockHistory({ itemId }: { itemId: string }) {
  const itemMovements = await getStockMovements(itemId);

  return (
    <section className="detail-section">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Audit trail</p>
          <h2>Stock movement history</h2>
        </div>
        <span className="count-pill">{itemMovements.length} entries</span>
      </div>
      {itemMovements.length === 0 ? (
        <p className="muted-copy">No stock movements have been recorded for this product.</p>
      ) : (
        <div className="history-list">
          {itemMovements.map((movement: StockMovement) => (
            <article className="history-row" key={movement.id}>
              <span className={`movement-mark movement-${movement.type.toLowerCase()}`}>
                {movement.type === 'IN' ? '+' : '−'}
              </span>
              <div>
                <strong>
                  Stock {movement.type === 'IN' ? 'added' : 'removed'} · {movement.quantity} units
                </strong>
                <p>{movement.reason}</p>
              </div>
              <time dateTime={movement.createdAt}>
                {new Date(movement.createdAt).toLocaleString()}
              </time>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
