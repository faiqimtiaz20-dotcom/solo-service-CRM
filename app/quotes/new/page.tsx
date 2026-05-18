'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import CrmLayout from '@/components/crm/layout/CrmLayout';
import CrmHeader from '@/components/crm/layout/CrmHeader';
import LineItemsEditor from '@/components/crm/ui/LineItemsEditor';
import { useCrm } from '@/lib/crm/useCrm';
import { useToast } from '@/components/crm/providers/ToastProvider';
import { uid, addActivity, calcLineTotals } from '@/lib/crm/store';
import type { LineItem, Quote } from '@/lib/crm/types';
import { formatMoney } from '@/lib/crm/helpers';

export default function NewQuotePage() {
  const router = useRouter();
  const params = useSearchParams();
  const { data, update } = useCrm();
  const { toast } = useToast();

  const contactParam = params.get('contactId');
  const [contactId, setContactId] = useState(contactParam ?? data.contacts[0]?.id ?? '');
  const [lineItems, setLineItems] = useState<LineItem[]>([]);
  const [validUntil, setValidUntil] = useState('');
  const [notes, setNotes] = useState('');

  const taxRate = data.documentDefaults.defaultTaxRate;
  const totals = useMemo(() => calcLineTotals(lineItems, taxRate), [lineItems, taxRate]);

  const addService = (serviceId: string) => {
    const svc = data.services.find((s) => s.id === serviceId);
    if (!svc) return;
    setLineItems((items) => [
      ...items,
      { id: uid('li'), description: svc.name, quantity: 1, unitPrice: svc.price },
    ]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (lineItems.length === 0) {
      toast('Add at least one line item', 'error');
      return;
    }
    const seq = data.quotes.length + 51;
    const number = `${data.documentDefaults.quotePrefix}-${seq}`;
    const quote: Quote = {
      id: uid('q'),
      number,
      publicToken: `qt-${seq}`,
      contactId,
      status: 'Draft',
      lineItems,
      subtotal: totals.subtotal,
      tax: totals.tax,
      total: totals.total,
      validUntil: validUntil || new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
      notes: notes.trim(),
      createdAt: new Date().toISOString(),
    };
    update((s) =>
      addActivity({ ...s, quotes: [quote, ...s.quotes] }, { description: `Quote ${number} created`, entityType: 'Quote', entityId: quote.id })
    );
    toast('Quote created');
    router.push(`/quotes/${quote.id}`);
  };

  const inputCls = 'mt-1 w-full border border-slate-200 rounded-lg px-3 py-2 text-sm';

  return (
    <CrmLayout>
      <CrmHeader title="Quotes" subtitle="New Quote" />
      <main className="flex-1 p-4 sm:p-6 max-w-2xl">
        <form className="bg-white rounded-xl border border-slate-200 p-6 space-y-4" onSubmit={handleSubmit}>
          <label className="block text-sm font-medium text-slate-700">
            Contact
            <select value={contactId} onChange={(e) => setContactId(e.target.value)} className={inputCls} required>
              {data.contacts.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Add from service catalog
            <select className={inputCls} defaultValue="" onChange={(e) => { if (e.target.value) addService(e.target.value); e.target.value = ''; }}>
              <option value="">Select service…</option>
              {data.services.filter((s) => s.active).map((s) => (
                <option key={s.id} value={s.id}>{s.name} — ${s.price}</option>
              ))}
            </select>
          </label>
          <LineItemsEditor items={lineItems} onChange={setLineItems} />
          <p className="text-sm text-right text-slate-600">Total {formatMoney(totals.total)}</p>
          <label className="block text-sm font-medium text-slate-700">Valid until<input type="date" value={validUntil} onChange={(e) => setValidUntil(e.target.value)} className={inputCls} /></label>
          <label className="block text-sm font-medium text-slate-700">Notes<textarea value={notes} onChange={(e) => setNotes(e.target.value)} className={inputCls} rows={2} /></label>
          <p className="flex gap-2">
            <button type="submit" className="px-4 py-2 bg-primary-600 text-white text-sm rounded-lg">Save</button>
            <Link href="/quotes" className="px-4 py-2 border text-sm rounded-lg">Cancel</Link>
          </p>
        </form>
      </main>
    </CrmLayout>
  );
}
