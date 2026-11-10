'use client';

import { useActionState, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Item } from '../../../src/types/inventory';
import { stockMovementAction } from '../actions';
import { emptyFormState } from '../form-state';

export default function StockMovementForm({ item, onSuccess }: { item: Item; onSuccess?: () => void }) {
  const router = useRouter();
  const action = stockMovementAction.bind(null, item.id);
  const [state, formAction, isPending] = useActionState(action, emptyFormState);
  const [submitted, setSubmitted] = useState<{ type: 'IN' | 'OUT'; quantity: number } | null>(null);

  useEffect(() => {
    if (!state.message || !submitted) return;
    const direction = submitted.type === 'IN' ? 'added' : 'removed';
    window.dispatchEvent(new CustomEvent('inv_tracker_inventory_changed', {
      detail: { message: state.success ? `${item.name} — ${submitted.quantity} units ${direction} successfully.` : state.message, kind: state.success ? 'success' : 'error' },
    }));
    if (state.success) { router.refresh(); window.dispatchEvent(new Event('inv_tracker_stock_succeeded')); onSuccess?.(); }
  }, [item.name, onSuccess, router, state.message, state.success, submitted]);

  return (
    <form action={formAction} className="movement-form" onSubmit={(event) => { const data = new FormData(event.currentTarget); setSubmitted({ type: data.get('type') === 'OUT' ? 'OUT' : 'IN', quantity: Number(data.get('quantity')) }); }}>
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
