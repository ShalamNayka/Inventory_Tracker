import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { Item } from '../../../src/types/inventory';
import LowStockBadge from './LowStockBadge';

const item: Item = {
  id: 'item-1',
  name: 'Keyboard',
  sku: 'KEY-001',
  categoryId: 'cat-1',
  price: 99,
  stock: 3,
  lowStockThreshold: 5,
};

describe('LowStockBadge', () => {
  it('shows low stock at or below the threshold', () => {
    render(<LowStockBadge item={item} />);
    expect(screen.getByText('Low stock')).toBeInTheDocument();
  });

  it('shows out of stock when quantity reaches zero', () => {
    render(<LowStockBadge item={{ ...item, stock: 0 }} />);
    expect(screen.getByText('Out of stock')).toBeInTheDocument();
  });

  it('shows in stock above the threshold', () => {
    render(<LowStockBadge item={{ ...item, stock: 6 }} />);
    expect(screen.getByText('In stock')).toBeInTheDocument();
  });
});
