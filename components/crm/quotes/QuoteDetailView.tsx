'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Briefcase,
  ChevronRight,
  Download,
  FileText,
  Mail,
  Receipt,
} from 'lucide-react';
import CrmLayout from '@/components/crm/layout/CrmLayout';
import StatusBadge from '@/components/crm/ui/StatusBadge';
import Modal from '@/components/crm/ui/Modal';
import CopyPublicLink from '@/components/crm/ui/CopyPublicLink';
import { useToast } from '@/components/crm/providers/ToastProvider';
import { useCrm } from '@/lib/crm/useCrm';
import { addActivity } from '@/lib/crm/store';
import {
  formatDate,
  formatDateTime,
  formatMoney,
  formatRelative,
  getActivitiesForQuote,
  getContact,
  getContactName,
  getPublicQuoteUrl,
  lineItemGross,
} from '@/lib/crm/helpers';
function Panel({
  title,
  children,
  className = '',
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`rounded-xl bg-white border border-slate-200 shadow-sm overflow-hidden ${className}`}
    >
      <div className="px-5 py-4 border-b border-slate-100">
        <h2 className="font-semibold text-slate-900">{title}</h2>
      </div>
      <div className="p-5">{children}</div>
    </section>
  );
}

function InfoField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-xs font-medium text-slate-500 uppercase tracking-wide mb-1">{label}</dt>
      <dd className="text-sm text-slate-900">{children}</dd>
    </div>
  );
}

interface QuoteDetailViewProps {
  quoteId: string;
}

export default function QuoteDetailView({ quoteId }: QuoteDetailViewProps) {
  const { data, update } = useCrm();
  const { toast } = useToast();
  const quote = data.quotes.find((q) => q.id === quoteId);
  const [sendOpen, setSendOpen] = useState(false);

  const contact = quote ? getContact(quote.contactId) : undefined;
  const taxRate = data.documentDefaults.defaultTaxRate;
  const currency = data.business.currency ?? 'USD';
  const discountPercent = quote?.discountPercent ?? 0;
  const discountAmount = quote ? (quote.subtotal * discountPercent) / 100 : 0;

  const activities = useMemo(
    () => (quote ? getActivitiesForQuote(quote.id) : []),
    [quote, data.activities]
  );

  const linkedJob = useMemo(
    () => (quote ? data.jobs.find((j) => j.quoteId === quote.id) : undefined),
    [quote, data.jobs]
  );

  const linkedInvoice = useMemo(
    () => (quote ? data.invoices.find((i) => i.quoteId === quote.id) : undefined),
    [quote, data.invoices]
  );

  const sendQuote = () => {
    if (!quote) return;
    update((s) =>
      addActivity(
        {
          ...s,
          quotes: s.quotes.map((q) =>
            q.id === quote.id ? { ...q, status: 'Sent' as const, sentAt: new Date().toISOString() } : q
          ),
        },
        { description: `Quote ${quote.number} sent`, entityType: 'Quote', entityId: quote.id }
      )
    );
    setSendOpen(false);
    toast('Quote sent');
  };

  if (!quote) {
    return (
      <CrmLayout>
        <main className="p-6 max-w-lg mx-auto text-center">
          <p className="text-slate-600">Quote not found.</p>
          <Link href="/quotes" className="inline-flex items-center gap-2 mt-4 text-sm text-primary-600">
            <ArrowLeft size={16} /> Back to quotes
          </Link>
        </main>
      </CrmLayout>
    );
  }

  return (
    <CrmLayout>
      <main className="flex-1 p-4 sm:p-6 lg:p-8 w-full print:p-0">
        <nav className="flex items-center gap-1.5 text-sm text-slate-500 mb-4 print:hidden">
          <Link href="/quotes" className="hover:text-primary-600">
            Quotes
          </Link>
          <ChevronRight size={14} className="opacity-40" />
          <span className="text-slate-700">{quote.number}</span>
        </nav>

        <div className="flex items-start gap-3 mb-6 print:mb-4">
          <Link
            href="/quotes"
            className="mt-1 p-2 rounded-lg border border-slate-200 hover:bg-slate-50 print:hidden"
            aria-label="Back to quotes"
          >
            <ArrowLeft size={18} />
          </Link>
          <div className="min-w-0 flex-1">
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">{quote.number}</h1>
            <p className="text-slate-500 mt-0.5">Quote details</p>
          </div>
          <div className="hidden sm:block print:hidden">
            <StatusBadge status={quote.status} />
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-5">
            <Panel title="Quote information">
              <dl className="grid sm:grid-cols-2 gap-5">
                <InfoField label="Client">
                  <Link href={`/contacts/${quote.contactId}`} className="text-primary-600 font-medium hover:underline">
                    {getContactName(quote.contactId)}
                  </Link>
                </InfoField>
                <InfoField label="Valid until">{formatDate(quote.validUntil)}</InfoField>
                <InfoField label="Status">
                  <StatusBadge status={quote.status} />
                </InfoField>
                <InfoField label="Currency">{currency}</InfoField>
                {linkedJob && (
                  <InfoField label="Linked job">
                    <Link href={`/jobs/${linkedJob.id}`} className="text-primary-600 hover:underline">
                      {linkedJob.title}
                    </Link>
                  </InfoField>
                )}
                {linkedInvoice && (
                  <InfoField label="Invoice">
                    <Link href={`/invoices/${linkedInvoice.id}`} className="text-primary-600 hover:underline">
                      {linkedInvoice.number}
                    </Link>
                  </InfoField>
                )}
                <InfoField label="Notes">
                  <span className="text-slate-600">{quote.notes || '—'}</span>
                </InfoField>
                <InfoField label="Created">{formatDate(quote.createdAt)}</InfoField>
              </dl>
            </Panel>

            <Panel title="Items">
              <div className="overflow-x-auto -mx-5 px-5">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wide border-b border-slate-100">
                      <th className="pb-3 pr-4 font-medium">Description</th>
                      <th className="pb-3 pr-4 font-medium w-20 text-center">Qty</th>
                      <th className="pb-3 pr-4 font-medium text-right w-28">Unit price</th>
                      <th className="pb-3 pr-4 font-medium text-right w-20">VAT</th>
                      <th className="pb-3 font-medium text-right w-28">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {quote.lineItems.map((li) => {
                      const lineNet = li.quantity * li.unitPrice;
                      const lineGross = lineItemGross(lineNet, taxRate);
                      return (
                        <tr key={li.id}>
                          <td className="py-3 pr-4 font-medium text-slate-900">{li.description}</td>
                          <td className="py-3 pr-4 text-center text-slate-600">{li.quantity}</td>
                          <td className="py-3 pr-4 text-right text-slate-600 tabular-nums">
                            {formatMoney(li.unitPrice)}
                          </td>
                          <td className="py-3 pr-4 text-right text-slate-500 tabular-nums">{taxRate}%</td>
                          <td className="py-3 text-right font-medium text-slate-900 tabular-nums">
                            {formatMoney(lineGross)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Panel>

            <Panel title="Summary">
              <dl className="space-y-2.5 max-w-xs ml-auto text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">Subtotal</dt>
                  <dd className="font-medium text-slate-900 tabular-nums">{formatMoney(quote.subtotal)}</dd>
                </div>
                {discountPercent > 0 && (
                  <div className="flex justify-between gap-4 text-emerald-700">
                    <dt>Discount ({discountPercent}%)</dt>
                    <dd className="font-medium tabular-nums">−{formatMoney(discountAmount)}</dd>
                  </div>
                )}
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">VAT ({taxRate}%)</dt>
                  <dd className="font-medium text-slate-900 tabular-nums">{formatMoney(quote.tax)}</dd>
                </div>
                <div className="flex justify-between gap-4 pt-3 border-t border-slate-200">
                  <dt className="font-semibold text-slate-900">Total</dt>
                  <dd className="text-xl font-bold text-slate-900 tabular-nums">{formatMoney(quote.total)}</dd>
                </div>
              </dl>
            </Panel>

            <p className="text-xs text-slate-400 print:hidden">
              Customer preview:{' '}
              <Link
                href={`/p/quote/${quote.publicToken}`}
                target="_blank"
                className="text-primary-600 hover:underline"
              >
                {getPublicQuoteUrl(quote.publicToken)}
              </Link>
            </p>
          </div>

          <aside className="space-y-5 print:hidden">
            <section className="rounded-xl bg-white border border-slate-200 shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100">
                <h2 className="font-semibold text-slate-900">Actions</h2>
              </div>
              <div className="p-4 space-y-2">
                <button
                  type="button"
                  onClick={() => setSendOpen(true)}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700"
                >
                  <Mail size={16} /> Send email
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-slate-700 rounded-lg hover:bg-slate-800"
                >
                  <Download size={16} /> Download PDF
                </button>
                <Link
                  href={`/invoices/new?quoteId=${quote.id}`}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-emerald-600 rounded-lg hover:bg-emerald-700"
                >
                  <Receipt size={16} /> Generate invoice
                </Link>
                <Link
                  href={`/jobs/new?quoteId=${quote.id}`}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
                >
                  <Briefcase size={16} /> Convert to job
                </Link>
                <Link
                  href={`/quotes/${quote.id}/edit`}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 rounded-lg"
                >
                  <FileText size={16} /> Edit quote
                </Link>
                <div className="pt-2 border-t border-slate-100">
                  <CopyPublicLink url={getPublicQuoteUrl(quote.publicToken)} label="Copy customer link" />
                </div>
              </div>
            </section>

            <section className="rounded-xl bg-white border border-slate-200 shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100">
                <h2 className="font-semibold text-slate-900">Activity</h2>
              </div>
              <div className="p-5">
                {activities.length === 0 ? (
                  <p className="text-sm text-slate-500">No activity yet.</p>
                ) : (
                  <ul className="space-y-4">
                    {activities.map((a, i) => (
                      <li key={a.id} className="relative pl-4">
                        {i < activities.length - 1 && (
                          <span className="absolute left-[5px] top-3 bottom-0 w-px bg-slate-200" />
                        )}
                        <span className="absolute left-0 top-1.5 h-2.5 w-2.5 rounded-full bg-primary-500 ring-2 ring-white" />
                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-700">
                          {a.description.split('—')[0]?.trim() || a.description}
                        </p>
                        <p className="text-xs text-slate-400 mt-0.5">
                          {formatRelative(a.occurredAt)} · {formatDateTime(a.occurredAt)}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </section>
          </aside>
        </div>
      </main>

      <Modal open={sendOpen} onClose={() => setSendOpen(false)} title="Send quote by email">
        <label className="block text-sm font-medium mb-1">
          To
          <input defaultValue={contact?.email} className="mt-1 w-full border border-slate-200 rounded-lg px-3 py-2 text-sm" />
        </label>
        <label className="block text-sm font-medium mt-3 mb-1">
          Subject
          <input defaultValue={`Quote ${quote.number}`} className="mt-1 w-full border border-slate-200 rounded-lg px-3 py-2 text-sm" />
        </label>
        <label className="block text-sm font-medium mt-3 mb-1">
          Message
          <textarea
            className="mt-1 w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
            rows={3}
            defaultValue="Please review your quote at the link below."
          />
        </label>
        <p className="text-xs text-slate-500 mt-2 break-all">{getPublicQuoteUrl(quote.publicToken)}</p>
        <button
          type="button"
          onClick={sendQuote}
          className="mt-4 w-full py-2.5 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700"
        >
          Send quote
        </button>
      </Modal>
    </CrmLayout>
  );
}




