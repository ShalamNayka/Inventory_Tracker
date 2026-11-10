import type { Item } from '../../../src/types/inventory';
import { isLowStock } from '../../../src/utils/inventoryRules';

export default function LowStockBadge({ item }: { item: Item }) {
  if (item.stock === 0) {
    return <span className="badge badge-danger">Out of stock</span>;
  }
  if (isLowStock(item)) {
    return <span className="badge badge-warning">Low stock</span>;
  }
  return <span className="badge badge-success">In stock</span>;
}
