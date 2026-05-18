'use client';

import { useParams } from 'next/navigation';
import { useMemo } from 'react';
import PublicDocumentLayout from '@/components/crm/layout/PublicDocumentLayout';
import StatusBadge from '@/components/crm/ui/StatusBadge';
import { useCrm } from '@/lib/crm/useCrm';
import { getContactName, formatMoney, formatDate } from '@/lib/crm/helpers';
import { addActivity } from '@/lib/crm/store';
import type { QuoteStatus } from '@/lib/crm/types';

export default function PublicQuotePage() {
  const params = useParams();
  const token = params.token as string;
  const { data, update } = useCrm();

  const quote = useMemo(() => {
    const t = token.toLowerCase();
    return data.quotes.find(
      (q) => q.publicToken.toLowerCase() === t || q.id === token || q.number.toLowerCase() === t
    );
  }, [data.quotes, token]);

  if (!quote) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100 p-6">
        <div className="bg-white rounded-xl border p-8 text-center max-w-md">
          <h1 className="text-lg font-semibold">Quote not found</h1>
          <p className="text-sm text-slate-500 mt-2">This link may be invalid or expired.</p>
        </div>
      </div>
    );
  }

  const respond = (status: QuoteStatus) => {
    update((s) =>
      addActivity(
        {
          ...s,
          quotes: s.quotes.map((q) => (q.id === quote.id ? { ...q, status } : q)),
        },
        { description: `Quote ${quote.number} ${status.toLowerCase()} by customer`, entityType: 'Quote', entityId: quote.id }
      )
    );
  };

  const canRespond = quote.status === 'Sent';

  return (
    <PublicDocumentLayout documentTitle={`Quote ${quote.number}`}>
      <article className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-sm text-slate-500">Prepared for</p>
            <p className="font-semibold text-slate-900">{getContactName(quote.contactId)}</p>
          </div>
          <StatusBadge status={quote.status} />
        </div>

        <p className="text-sm text-slate-500">Valid until {formatDate(quote.validUntil)}</p>

        <table className="w-full text-sm">
          <thead>
            <tr className="text-slate-500 border-b text-left">
              <th className="pb-2 font-medium">Description</th>
              <th className="pb-2 font-medium">Qty</th>
              <th className="pb-2 font-medium text-right">Amount</th>
            </tr>
          </thead>
          <tbody>
            {quote.lineItems.map((li) => (
              <tr key={li.id} className="border-b border-slate-50">
                <td className="py-3">{li.description}</td>
                <td className="py-3">{li.quantity}</td>
                <td className="py-3 text-right">{formatMoney(li.unitPrice * li.quantity)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="text-right space-y-1 text-sm">
          <p className="text-slate-500">Subtotal {formatMoney(quote.subtotal)}</p>
          <p className="text-slate-500">Tax {formatMoney(quote.tax)}</p>
          <p className="text-xl font-bold text-slate-900">Total {formatMoney(quote.total)}</p>
        </div>

        {quote.notes && <p className="text-sm text-slate-600 bg-slate-50 p-3 rounded-lg">{quote.notes}</p>}

        {canRespond && (
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button type="button" onClick={() => respond('Accepted')} className="flex-1 py-2.5 bg-emerald-600 text-white font-medium rounded-lg hover:bg-emerald-700">
              Accept Quote
            </button>
            <button type="button" onClick={() => respond('Declined')} className="flex-1 py-2.5 border border-slate-200 text-slate-700 font-medium rounded-lg hover:bg-slate-50">
              Decline
            </button>
          </div>
        )}

        {(quote.status === 'Accepted' || quote.status === 'Declined') && (
          <p className="text-sm text-center text-slate-600 bg-slate-50 p-3 rounded-lg">
            Thank you. Your response has been recorded.
          </p>
        )}
      </article>
    </PublicDocumentLayout>
  );
}
