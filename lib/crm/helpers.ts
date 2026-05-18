import { getCrmState } from './store';
import type { Activity, Job, Quote, Invoice, Contact, Task, CallLog } from './types';

function state() {
  return getCrmState();
}

export function getContact(id: string) {
  return state().contacts.find((c) => c.id === id);
}

export function getContactName(id: string) {
  return getContact(id)?.name ?? 'Unknown';
}

export function getJob(id: string) {
  return state().jobs.find((j) => j.id === id);
}

export function getQuote(id: string) {
  return state().quotes.find((q) => q.id === id);
}

export function getQuoteByToken(token: string) {
  const t = token.toLowerCase();
  return state().quotes.find(
    (q) => q.publicToken.toLowerCase() === t || q.id === token || q.number.toLowerCase() === t
  );
}

export function getInvoice(id: string) {
  return state().invoices.find((i) => i.id === id);
}

export function getInvoiceByToken(token: string) {
  const t = token.toLowerCase();
  return state().invoices.find(
    (i) => i.publicToken.toLowerCase() === t || i.id === token || i.number.toLowerCase() === t
  );
}

export function getTask(id: string) {
  return state().tasks.find((t) => t.id === id);
}

export function getCallLog(id: string) {
  return state().callLogs.find((c) => c.id === id);
}

export function getService(id: string) {
  return state().services.find((s) => s.id === id);
}

export function getActivitiesForJob(jobId: string) {
  return state()
    .activities.filter((a) => a.entityType === 'Job' && a.entityId === jobId)
    .sort((a, b) => new Date(b.occurredAt).getTime() - new Date(a.occurredAt).getTime());
}

export function getActivitiesForQuote(quoteId: string) {
  return state()
    .activities.filter((a) => a.entityType === 'Quote' && a.entityId === quoteId)
    .sort((a, b) => new Date(b.occurredAt).getTime() - new Date(a.occurredAt).getTime());
}

export function getActivitiesForInvoice(invoiceId: string) {
  return state()
    .activities.filter((a) => a.entityType === 'Invoice' && a.entityId === invoiceId)
    .sort((a, b) => new Date(b.occurredAt).getTime() - new Date(a.occurredAt).getTime());
}

export function lineItemGross(amount: number, taxRate: number) {
  return amount * (1 + taxRate / 100);
}

export function getActivitiesForContact(contactId: string) {
  const jobIds = state().jobs.filter((j) => j.contactId === contactId).map((j) => j.id);
  const quoteIds = state().quotes.filter((q) => q.contactId === contactId).map((q) => q.id);
  const invoiceIds = state().invoices.filter((i) => i.contactId === contactId).map((i) => i.id);
  return state()
    .activities.filter(
      (a) =>
        (a.entityType === 'Contact' && a.entityId === contactId) ||
        (a.entityType === 'Job' && jobIds.includes(a.entityId)) ||
        (a.entityType === 'Quote' && quoteIds.includes(a.entityId)) ||
        (a.entityType === 'Invoice' && invoiceIds.includes(a.entityId))
    )
    .sort((a, b) => new Date(b.occurredAt).getTime() - new Date(a.occurredAt).getTime());
}

export function formatMoney(amount: number) {
  const currency = getCrmState().business.currency ?? 'USD';
  return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(amount);
}

export function formatDate(iso: string | null, options?: Intl.DateTimeFormatOptions) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-US', options ?? { month: 'short', day: 'numeric', year: 'numeric' });
}

export function formatDateTime(iso: string | null) {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatRelative(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const hours = Math.floor(diff / 3600000);
  if (hours < 1) return 'Just now';
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return formatDate(iso);
}

export function getPublicQuoteUrl(token: string) {
  if (typeof window !== 'undefined') return `${window.location.origin}/p/quote/${token}`;
  return `/p/quote/${token}`;
}

export function getPublicInvoiceUrl(token: string) {
  if (typeof window !== 'undefined') return `${window.location.origin}/p/invoice/${token}`;
  return `/p/invoice/${token}`;
}

export function jobsThisWeek(jobs: Job[]) {
  const now = new Date();
  const start = new Date(now);
  start.setDate(now.getDate() - now.getDay());
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(start.getDate() + 7);
  return jobs.filter((j) => {
    const d = new Date(j.createdAt);
    return d >= start && d < end;
  });
}

export function openQuotes(quotes: Quote[]) {
  return quotes.filter((q) => q.status === 'Sent' || q.status === 'Draft');
}

export function unpaidInvoices(invoices: Invoice[]) {
  return invoices.filter((i) => i.status === 'Sent' || i.status === 'Overdue');
}
