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
import type { Invoice, LineItem } from '@/lib/crm/types';
import { formatMoney, getJob } from '@/lib/crm/helpers';

export default function NewInvoicePage() {
  const router = useRouter();
  const params = useSearchParams();
  const { data, update } = useCrm();
  const { toast } = useToast();

  const job = params.get('jobId') ? getJob(params.get('jobId')!) : undefined;
  const quoteFromParam = params.get('quoteId')
    ? data.quotes.find((q) => q.id === params.get('quoteId'))
    : undefined;
  const quote = quoteFromParam ?? (job?.quoteId ? data.quotes.find((q) => q.id === job.quoteId) : undefined);

  const [contactId, setContactId] = useState(job?.contactId ?? quote?.contactId ?? data.contacts[0]?.id ?? '');
  const [lineItems, setLineItems] = useState<LineItem[]>(
    job?.lineItems?.length
      ? job.lineItems.map((li) => ({ ...li, id: uid('li') }))
      : quote?.lineItems.map((li) => ({ ...li, id: uid('li') })) ?? []
  );
  const [dueDate, setDueDate] = useState(
    new Date(Date.now() + data.documentDefaults.defaultDueDays * 86400000).toISOString().slice(0, 10)
  );
  const [notes, setNotes] = useState(job?.notes ?? quote?.notes ?? '');

  const taxRate = data.documentDefaults.defaultTaxRate;
  const totals = useMemo(() => calcLineTotals(lineItems, taxRate), [lineItems, taxRate]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (lineItems.length === 0) {
      toast('Add at least one line item', 'error');
      return;
    }
    const seq = data.invoices.length + 11;
    const number = `${data.documentDefaults.invoicePrefix}-${seq}`;
    const invoice: Invoice = {
      id: uid('inv'),
      number,
      publicToken: `inv-${seq}`,
      contactId,
      jobId: job?.id,
      quoteId: job?.quoteId ?? quote?.id,
      status: 'Draft',
      lineItems,
      subtotal: totals.subtotal,
      tax: totals.tax,
      total: totals.total,
      dueDate,
      notes: notes.trim(),
      createdAt: new Date().toISOString(),
    };
    update((s) =>
      addActivity({ ...s, invoices: [invoice, ...s.invoices] }, { description: `Invoice ${number} created`, entityType: 'Invoice', entityId: invoice.id })
    );
    toast('Invoice created');
    router.push(`/invoices/${invoice.id}`);
  };

  const inputCls = 'mt-1 w-full border border-slate-200 rounded-lg px-3 py-2 text-sm';

  return (
    <CrmLayout>
      <CrmHeader title="Invoices" subtitle="New Invoice" />
      <main className="flex-1 p-4 sm:p-6 max-w-2xl">
        {job && <p className="text-sm text-primary-700 bg-primary-50 border border-primary-100 rounded-lg p-3 mb-4">Prefilled from job: {job.title}</p>}
        <form className="bg-white rounded-xl border border-slate-200 p-6 space-y-4" onSubmit={handleSubmit}>
          <label className="block text-sm font-medium text-slate-700">
            Contact
            <select value={contactId} onChange={(e) => setContactId(e.target.value)} className={inputCls} required>
              {data.contacts.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
          <LineItemsEditor items={lineItems} onChange={setLineItems} />
          <p className="text-sm text-right text-slate-600">Total {formatMoney(totals.total)}</p>
          <label className="block text-sm font-medium text-slate-700">Due date<input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className={inputCls} required /></label>
          <label className="block text-sm font-medium text-slate-700">Notes<textarea value={notes} onChange={(e) => setNotes(e.target.value)} className={inputCls} rows={2} /></label>
          <p className="flex gap-2">
            <button type="submit" className="px-4 py-2 bg-primary-600 text-white text-sm rounded-lg">Save</button>
            <Link href="/invoices" className="px-4 py-2 border text-sm rounded-lg">Cancel</Link>
          </p>
        </form>
      </main>
    </CrmLayout>
  );
}
