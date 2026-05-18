'use client';

import type { LineItem } from '@/lib/crm/types';
import { formatMoney } from '@/lib/crm/helpers';
import { uid } from '@/lib/crm/store';

export default function LineItemsEditor({
  items,
  onChange,
  services,
}: {
  items: LineItem[];
  onChange: (items: LineItem[]) => void;
  services?: { id: string; name: string; price: number }[];
}) {
  const addRow = () => {
    onChange([...items, { id: uid('li'), description: '', quantity: 1, unitPrice: 0 }]);
  };

  const update = (id: string, patch: Partial<LineItem>) => {
    onChange(items.map((i) => (i.id === id ? { ...i, ...patch } : i)));
  };

  const remove = (id: string) => onChange(items.filter((i) => i.id !== id));

  const subtotal = items.reduce((s, i) => s + i.quantity * i.unitPrice, 0);

  return (
    <div className="space-y-3">
      {items.map((item) => (
        <div key={item.id} className="grid grid-cols-12 gap-2 items-start border-b border-slate-100 pb-3">
          <div className="col-span-12 sm:col-span-5">
            <input
              className="w-full border rounded-lg px-2 py-1.5 text-sm"
              placeholder="Description"
              value={item.description}
              onChange={(e) => update(item.id, { description: e.target.value })}
              list={services ? 'services-list' : undefined}
            />
          </div>
          <div className="col-span-4 sm:col-span-2">
            <input
              type="number"
              min={1}
              className="w-full border rounded-lg px-2 py-1.5 text-sm"
              value={item.quantity}
              onChange={(e) => update(item.id, { quantity: Number(e.target.value) })}
            />
          </div>
          <div className="col-span-4 sm:col-span-2">
            <input
              type="number"
              min={0}
              step={0.01}
              className="w-full border rounded-lg px-2 py-1.5 text-sm"
              value={item.unitPrice}
              onChange={(e) => update(item.id, { unitPrice: Number(e.target.value) })}
            />
          </div>
          <div className="col-span-3 sm:col-span-2 text-sm text-right pt-1.5">{formatMoney(item.quantity * item.unitPrice)}</div>
          <div className="col-span-1">
            <button type="button" onClick={() => remove(item.id)} className="text-red-500 text-sm">×</button>
          </div>
        </div>
      ))}
      {services && (
        <datalist id="services-list">
          {services.map((s) => (
            <option key={s.id} value={s.name} />
          ))}
        </datalist>
      )}
      <div className="flex justify-between items-center">
        <button type="button" onClick={addRow} className="text-sm text-primary-600 font-medium">+ Add line</button>
        <p className="text-sm font-medium">Subtotal {formatMoney(subtotal)}</p>
      </div>
    </div>
  );
}
