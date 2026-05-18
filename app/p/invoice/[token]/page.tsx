'use client';

import { useParams } from 'next/navigation';
import PublicDocumentLayout from '@/components/crm/layout/PublicDocumentLayout';
import StatusBadge from '@/components/crm/ui/StatusBadge';
import { getInvoiceByToken, getContactName, formatMoney, formatDate } from '@/lib/crm/helpers';

export default function PublicInvoicePage() {
  const params = useParams();
  const invoice = getInvoiceByToken(params.token as string);

  if (!invoice) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100 p-6">
        <div className="bg-white rounded-xl border p-8 text-center max-w-md">
          <h1 className="text-lg font-semibold">Invoice not found</h1>
          <p className="text-sm text-slate-500 mt-2">This link may be invalid or expired.</p>
        </div>
      </div>
    );
  }

  const isPaid = invoice.status === 'Paid';

  return (
    <PublicDocumentLayout documentTitle={`Invoice ${invoice.number}`}>
      <article className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-sm text-slate-500">Bill to</p>
            <p className="font-semibold text-slate-900">{getContactName(invoice.contactId)}</p>
          </div>
          <StatusBadge status={invoice.status} />
        </div>

        <p className="text-sm text-slate-500">Due date: {formatDate(invoice.dueDate)}</p>

        <table className="w-full text-sm">
          <thead>
            <tr className="text-slate-500 border-b text-left">
              <th className="pb-2 font-medium">Description</th>
              <th className="pb-2 font-medium text-right">Amount</th>
            </tr>
          </thead>
          <tbody>
            {invoice.lineItems.map((li) => (
              <tr key={li.id} className="border-b border-slate-50">
                <td className="py-3">{li.description}</td>
                <td className="py-3 text-right">{formatMoney(li.unitPrice * li.quantity)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="text-right space-y-1 text-sm">
          <p className="text-slate-500">Subtotal {formatMoney(invoice.subtotal)}</p>
          <p className="text-slate-500">Tax {formatMoney(invoice.tax)}</p>
          <p className="text-xl font-bold text-slate-900">Total {formatMoney(invoice.total)}</p>
        </div>

        {!isPaid && (
          <button
            type="button"
            onClick={() => alert('Payment links can be added later. This is a mock button.')}
            className="w-full py-3 bg-primary-600 text-white font-semibold rounded-lg hover:bg-primary-700"
          >
            Pay Now
          </button>
        )}

        {isPaid && (
          <p className="text-center text-sm text-emerald-700 bg-emerald-50 py-3 rounded-lg font-medium">
            This invoice has been paid. Thank you!
          </p>
        )}

        <p className="text-xs text-slate-400 text-center">Payment links (e.g. Stripe) can be added in a future version.</p>
      </article>
    </PublicDocumentLayout>
  );
}
