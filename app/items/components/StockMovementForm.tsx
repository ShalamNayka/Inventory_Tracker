'use client';

import { useActionState, useEffect } from 'react';
import type { Item } from '../../../src/types/inventory';
import { stockMovementAction } from '../actions';
import { emptyFormState } from '../form-state';

export default function StockMovementForm({ item }: { item: Item }) {
  const action = stockMovementAction.bind(null, item.id);
  const [state, formAction, isPending] = useActionState(action, emptyFormState);

  useEffect(() => {
    if (!state.success) return;
    window.dispatchEvent(new CustomEvent('inv_tracker_inventory_changed', {
      detail: { message: `${item.name} stock was updated.` },
    }));
  }, [item.name, state.success]);

  return (
    <form action={formAction} className="movement-form">
      <h2>Adjust stock</h2>
      {state.message && (
        <p className={state.success ? 'form-message success-message' : 'form-message'} role="status">
          {state.message}
        </p>
      )}
      <div className="movement-fields">
        <label>
          Movement
          <select name="type" defaultValue="IN">
            <option value="IN">Stock in</option>
            <option value="OUT">Stock out</option>
          </select>
        </label>
        <label>
          Quantity
          <input name="quantity" type="number" min="1" step="1" required />
        </label>
      </div>
      <label>
        Reason
        <input name="reason" required maxLength={200} placeholder="Delivery, sale, adjustment…" />
      </label>
      <button type="submit" className="button button-primary" disabled={isPending}>
        {isPending ? 'Saving movement…' : 'Save movement'}
      </button>
    </form>
  );
}
