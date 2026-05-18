'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Ban,
  CheckCircle2,
  ChevronRight,
  Download,
  FileText,
  Mail,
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
  getActivitiesForInvoice,
  getContact,
  getContactName,
  getPublicInvoiceUrl,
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

interface InvoiceDetailViewProps {
  invoiceId: string;
}

export default function InvoiceDetailView({ invoiceId }: InvoiceDetailViewProps) {
  const { data, update } = useCrm();
  const { toast } = useToast();
  const invoice = data.invoices.find((i) => i.id === invoiceId);
  const [sendOpen, setSendOpen] = useState(false);
  const [paidOpen, setPaidOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [method, setMethod] = useState('Transfer');
  const [reference, setReference] = useState('');

  const contact = invoice ? getContact(invoice.contactId) : undefined;
  const taxRate = data.documentDefaults.defaultTaxRate;
  const currency = data.business.currency ?? 'USD';
  const paymentTerms = data.documentDefaults.defaultTerms;
  const discountPercent = invoice?.discountPercent ?? 0;
  const discountAmount = invoice ? (invoice.subtotal * discountPercent) / 100 : 0;

  const activities = useMemo(
    () => (invoice ? getActivitiesForInvoice(invoice.id) : []),
    [invoice, data.activities]
  );

  const linkedQuote = useMemo(
    () => (invoice?.quoteId ? data.quotes.find((q) => q.id === invoice.quoteId) : undefined),
    [invoice, data.quotes]
  );

  const linkedJob = useMemo(
    () => (invoice?.jobId ? data.jobs.find((j) => j.id === invoice.jobId) : undefined),
    [invoice, data.jobs]
  );

  const emailHistory = useMemo(() => {
    if (!invoice?.sentAt || !contact?.email) return [];
    return [
      {
        id: 'eh-1',
        subject: `Invoice ${invoice.number} from ${data.business.name}`,
        to: contact.email,
        sentAt: invoice.sentAt,
      },
    ];
  }, [invoice, contact, data.business.name]);

  const sendInvoice = () => {
    if (!invoice) return;
    update((s) =>
      addActivity(
        {
          ...s,
          invoices: s.invoices.map((i) =>
            i.id === invoice.id
              ? { ...i, status: i.status === 'Draft' ? 'Sent' : i.status, sentAt: new Date().toISOString() }
              : i
          ),
        },
        { description: `Invoice ${invoice.number} sent`, entityType: 'Invoice', entityId: invoice.id }
      )
    );
    setSendOpen(false);
    toast('Invoice sent');
  };

  const markPaid = () => {
    if (!invoice) return;
    update((s) =>
      addActivity(
        {
          ...s,
          invoices: s.invoices.map((i) =>
            i.id === invoice.id
              ? {
                  ...i,
                  status: 'Paid' as const,
                  paidAt: new Date().toISOString(),
                  paymentMethod: method,
                  paymentReference: reference,
                }
              : i
          ),
        },
        { description: `Invoice ${invoice.number} marked paid`, entityType: 'Invoice', entityId: invoice.id }
      )
    );
    setPaidOpen(false);
    toast('Invoice marked as paid');
  };

  const cancelInvoice = () => {
    if (!invoice) return;
    update((s) =>
      addActivity(
        {
          ...s,
          invoices: s.invoices.map((i) =>
            i.id === invoice.id ? { ...i, status: 'Cancelled' as const } : i
          ),
        },
        { description: `Invoice ${invoice.number} cancelled`, entityType: 'Invoice', entityId: invoice.id }
      )
    );
    setCancelOpen(false);
    toast('Invoice cancelled');
  };

  if (!invoice) {
    return (
      <CrmLayout>
        <main className="p-6 max-w-lg mx-auto text-center">
          <p className="text-slate-600">Invoice not found.</p>
          <Link href="/invoices" className="inline-flex items-center gap-2 mt-4 text-sm text-primary-600">
            <ArrowLeft size={16} /> Back to invoices
          </Link>
        </main>
      </CrmLayout>
    );
  }

  const canMarkPaid = invoice.status === 'Sent' || invoice.status === 'Overdue';
  const canCancel = invoice.status === 'Sent' || invoice.status === 'Overdue' || invoice.status === 'Draft';

  return (
    <CrmLayout>
      <main className="flex-1 p-4 sm:p-6 lg:p-8 w-full print:p-0">
        <nav className="flex items-center gap-1.5 text-sm text-slate-500 mb-4 print:hidden">
          <Link href="/invoices" className="hover:text-primary-600">
            Invoices
          </Link>
          <ChevronRight size={14} className="opacity-40" />
          <span className="text-slate-700">{invoice.number}</span>
        </nav>

        <div className="flex items-start gap-3 mb-6 print:mb-4">
          <Link
            href="/invoices"
            className="mt-1 p-2 rounded-lg border border-slate-200 hover:bg-slate-50 print:hidden"
            aria-label="Back to invoices"
          >
            <ArrowLeft size={18} />
          </Link>
          <div className="min-w-0 flex-1">
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">{invoice.number}</h1>
            <p className="text-slate-500 mt-0.5">Invoice details</p>
          </div>
          <div className="hidden sm:block print:hidden">
            <StatusBadge status={invoice.status} />
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-5">
            <Panel title="Invoice information">
              <dl className="grid sm:grid-cols-2 gap-5">
                <InfoField label="Client">
                  <Link
                    href={`/contacts/${invoice.contactId}`}
                    className="text-primary-600 font-medium hover:underline"
                  >
                    {getContactName(invoice.contactId)}
                  </Link>
                </InfoField>
                <InfoField label="Order / quote">
                  {linkedQuote ? (
                    <Link href={`/quotes/${linkedQuote.id}`} className="text-primary-600 hover:underline">
                      {linkedQuote.number}
                    </Link>
                  ) : linkedJob ? (
                    <Link href={`/jobs/${linkedJob.id}`} className="text-primary-600 hover:underline">
                      {linkedJob.title}
                    </Link>
                  ) : (
                    '—'
                  )}
                </InfoField>
                <InfoField label="Issue date">{formatDate(invoice.createdAt)}</InfoField>
                <InfoField label="Due date">{formatDate(invoice.dueDate)}</InfoField>
                <InfoField label="Payment terms">
                  <span className="text-slate-600">{paymentTerms}</span>
                </InfoField>
                <InfoField label="Currency">{currency}</InfoField>
                <InfoField label="Status">
                  <StatusBadge status={invoice.status} />
                </InfoField>
                {invoice.paidAt && (
                  <InfoField label="Paid on">{formatDateTime(invoice.paidAt)}</InfoField>
                )}
                <InfoField label="Notes">
                  <span className="text-slate-600">{invoice.notes || '—'}</span>
                </InfoField>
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
                    {invoice.lineItems.map((li) => {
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
                  <dd className="font-medium text-slate-900 tabular-nums">{formatMoney(invoice.subtotal)}</dd>
                </div>
                {discountPercent > 0 && (
                  <div className="flex justify-between gap-4 text-emerald-700">
                    <dt>Discount ({discountPercent}%)</dt>
                    <dd className="font-medium tabular-nums">−{formatMoney(discountAmount)}</dd>
                  </div>
                )}
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">VAT ({taxRate}%)</dt>
                  <dd className="font-medium text-slate-900 tabular-nums">{formatMoney(invoice.tax)}</dd>
                </div>
                <div className="flex justify-between gap-4 pt-3 border-t border-slate-200">
                  <dt className="font-semibold text-slate-900">Total</dt>
                  <dd className="text-xl font-bold text-slate-900 tabular-nums">{formatMoney(invoice.total)}</dd>
                </div>
              </dl>
            </Panel>

            <p className="text-xs text-slate-400 print:hidden">
              Customer preview:{' '}
              <Link
                href={`/p/invoice/${invoice.publicToken}`}
                target="_blank"
                className="text-primary-600 hover:underline"
              >
                {getPublicInvoiceUrl(invoice.publicToken)}
              </Link>
            </p>
          </div>

          <aside className="space-y-5 print:hidden">
            <section className="rounded-xl bg-white border border-slate-200 shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100">
                <h2 className="font-semibold text-slate-900">Actions</h2>
              </div>
              <div className="p-4 space-y-2">
                {invoice.status !== 'Cancelled' && invoice.status !== 'Paid' && (
                  <button
                    type="button"
                    onClick={() => setSendOpen(true)}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700"
                  >
                    <Mail size={16} /> Send email
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-slate-700 rounded-lg hover:bg-slate-800"
                >
                  <Download size={16} /> Download PDF
                </button>
                {canMarkPaid && (
                  <button
                    type="button"
                    onClick={() => setPaidOpen(true)}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-emerald-600 rounded-lg hover:bg-emerald-700"
                  >
                    <CheckCircle2 size={16} /> Mark as paid
                  </button>
                )}
                {canCancel && (
                  <button
                    type="button"
                    onClick={() => setCancelOpen(true)}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700"
                  >
                    <Ban size={16} /> Cancel invoice
                  </button>
                )}
                <Link
                  href={`/invoices/${invoice.id}/edit`}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 rounded-lg"
                >
                  <FileText size={16} /> Edit invoice
                </Link>
                <div className="pt-2 border-t border-slate-100">
                  <CopyPublicLink url={getPublicInvoiceUrl(invoice.publicToken)} label="Copy customer link" />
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

            <section className="rounded-xl bg-white border border-slate-200 shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100">
                <h2 className="font-semibold text-slate-900">Email history</h2>
              </div>
              <div className="p-5">
                {emailHistory.length === 0 ? (
                  <p className="text-sm text-slate-500">No emails sent yet.</p>
                ) : (
                  <ul className="space-y-3">
                    {emailHistory.map((email) => (
                      <li
                        key={email.id}
                        className="rounded-lg border border-slate-100 bg-slate-50/80 p-3 text-sm"
                      >
                        <p className="font-medium text-slate-900">{email.subject}</p>
                        <p className="text-xs text-slate-500 mt-1">To: {email.to}</p>
                        <p className="text-xs text-slate-400 mt-2 flex items-center gap-2">
                          {formatDate(email.sentAt)}
                          <span className="inline-flex px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase bg-emerald-100 text-emerald-800">
                            Sent
                          </span>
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

      <Modal open={sendOpen} onClose={() => setSendOpen(false)} title="Send invoice by email">
        <label className="block text-sm font-medium mb-1">
          To
          <input
            defaultValue={contact?.email}
            className="mt-1 w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
          />
        </label>
        <label className="block text-sm font-medium mt-3 mb-1">
          Subject
          <input
            defaultValue={`Invoice ${invoice.number} from ${data.business.name}`}
            className="mt-1 w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
          />
        </label>
        <label className="block text-sm font-medium mt-3 mb-1">
          Message
          <textarea
            className="mt-1 w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
            rows={3}
            defaultValue="Please find your invoice at the link below. Payment is due per the terms shown."
          />
        </label>
        <p className="text-xs text-slate-500 mt-2 break-all">{getPublicInvoiceUrl(invoice.publicToken)}</p>
        <button
          type="button"
          onClick={sendInvoice}
          className="mt-4 w-full py-2.5 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700"
        >
          Send invoice
        </button>
      </Modal>

      <Modal open={paidOpen} onClose={() => setPaidOpen(false)} title="Mark as paid">
        <label className="block text-sm font-medium">
          Payment method
          <select
            value={method}
            onChange={(e) => setMethod(e.target.value)}
            className="mt-1 w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
          >
            <option>Cash</option>
            <option>Check</option>
            <option>Card</option>
            <option>Transfer</option>
          </select>
        </label>
        <label className="block text-sm font-medium mt-3">
          Reference
          <input
            value={reference}
            onChange={(e) => setReference(e.target.value)}
            className="mt-1 w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
            placeholder="Transaction ID or check #"
          />
        </label>
        <button
          type="button"
          onClick={markPaid}
          className="mt-4 w-full py-2.5 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700"
        >
          Confirm paid
        </button>
      </Modal>

      <Modal open={cancelOpen} onClose={() => setCancelOpen(false)} title="Cancel invoice?">
        <p className="text-sm text-slate-600 mb-4">
          This will cancel <strong>{invoice.number}</strong>. This action cannot be undone.
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={cancelInvoice}
            className="flex-1 py-2.5 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700"
          >
            Cancel invoice
          </button>
          <button
            type="button"
            onClick={() => setCancelOpen(false)}
            className="flex-1 py-2.5 border border-slate-200 rounded-lg text-sm"
          >
            Keep
          </button>
        </div>
      </Modal>
    </CrmLayout>
  );
}

