'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import CrmLayout from '@/components/crm/layout/CrmLayout';
import CrmHeader from '@/components/crm/layout/CrmHeader';
import LineItemsEditor from '@/components/crm/ui/LineItemsEditor';
import { useCrm } from '@/lib/crm/useCrm';
import { useToast } from '@/components/crm/providers/ToastProvider';
import { updateCrmState, addActivity, calcLineTotals } from '@/lib/crm/store';
import type { LineItem, InvoiceStatus } from '@/lib/crm/types';
import { formatMoney } from '@/lib/crm/helpers';

export default function EditInvoicePage() {
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const { data } = useCrm();
  const existing = data.invoices.find((i) => i.id === params.id);

  const [contactId, setContactId] = useState(existing?.contactId ?? '');
  const [status, setStatus] = useState<InvoiceStatus>(existing?.status ?? 'Draft');
  const [lineItems, setLineItems] = useState<LineItem[]>(existing?.lineItems ?? []);
  const [dueDate, setDueDate] = useState(existing?.dueDate ?? '');
  const [notes, setNotes] = useState(existing?.notes ?? '');

  if (!existing) {
    return (
      <CrmLayout>
        <CrmHeader title="Invoices" />
        <main className="p-6"><p className="text-slate-500">Invoice not found.</p></main>
      </CrmLayout>
    );
  }

  const taxRate = data.documentDefaults.defaultTaxRate;
  const totals = calcLineTotals(lineItems, taxRate);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateCrmState((s) =>
      addActivity(
        {
          ...s,
          invoices: s.invoices.map((inv) =>
            inv.id === existing.id
              ? {
                  ...inv,
                  contactId,
                  status,
                  lineItems,
                  subtotal: totals.subtotal,
                  tax: totals.tax,
                  total: totals.total,
                  dueDate,
                  notes: notes.trim(),
                }
              : inv
          ),
        },
        { description: `Invoice ${existing.number} updated`, entityType: 'Invoice', entityId: existing.id }
      )
    );
    toast('Invoice saved', 'success');
    router.push(`/invoices/${existing.id}`);
  };

  const inputCls = 'mt-1 w-full border border-slate-200 rounded-lg px-3 py-2 text-sm';

  return (
    <CrmLayout>
      <CrmHeader title="Invoices" subtitle={`Edit ${existing.number}`} />
      <main className="flex-1 p-4 sm:p-6 max-w-2xl">
        <form className="bg-white rounded-xl border border-slate-200 p-6 space-y-4" onSubmit={handleSubmit}>
          <label className="block text-sm font-medium text-slate-700">
            Contact
            <select value={contactId} onChange={(e) => setContactId(e.target.value)} className={inputCls} required>
              {data.contacts.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Status
            <select value={status} onChange={(e) => setStatus(e.target.value as InvoiceStatus)} className={inputCls}>
              <option>Draft</option>
              <option>Sent</option>
              <option>Paid</option>
              <option>Overdue</option>
            </select>
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Due date
            <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className={inputCls} />
          </label>
          <div>
            <p className="text-sm font-medium text-slate-700 mb-2">Line items</p>
            <LineItemsEditor
              items={lineItems}
              onChange={setLineItems}
              services={data.services.filter((s) => s.active).map((s) => ({ id: s.id, name: s.name, price: s.price }))}
            />
          </div>
          <p className="text-right text-sm text-slate-600">
            Tax ({taxRate}%): {formatMoney(totals.tax)} · Total: <span className="font-bold text-slate-900">{formatMoney(totals.total)}</span>
          </p>
          <label className="block text-sm font-medium text-slate-700">
            Notes
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} className={inputCls} rows={2} />
          </label>
          <p className="flex gap-2 pt-2">
            <button type="submit" className="px-4 py-2 bg-primary-600 text-white text-sm rounded-lg">Save invoice</button>
            <Link href={`/invoices/${existing.id}`} className="px-4 py-2 border border-slate-200 text-sm rounded-lg">Cancel</Link>
          </p>
        </form>
      </main>
    </CrmLayout>
  );
}
