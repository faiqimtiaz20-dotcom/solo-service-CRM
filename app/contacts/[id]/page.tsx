'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import CrmLayout from '@/components/crm/layout/CrmLayout';
import CrmHeader from '@/components/crm/layout/CrmHeader';
import StatusBadge from '@/components/crm/ui/StatusBadge';
import { useCrm } from '@/lib/crm/useCrm';
import { formatMoney, formatRelative, getActivitiesForContact } from '@/lib/crm/helpers';
import { Phone, Mail, MessageSquare } from 'lucide-react';

type Tab = 'Details' | 'Jobs' | 'Quotes' | 'Invoices' | 'Notes' | 'Activity';

export default function ContactDetailPage() {
  const params = useParams();
  const { data } = useCrm();
  const [tab, setTab] = useState<Tab>('Details');
  const contact = data.contacts.find((c) => c.id === params.id);

  if (!contact) {
    return (
      <CrmLayout>
        <CrmHeader title="Contacts" />
        <main className="p-6"><p className="text-slate-500">Contact not found.</p></main>
      </CrmLayout>
    );
  }

  const jobs = data.jobs.filter((j) => j.contactId === contact.id);
  const quotes = data.quotes.filter((q) => q.contactId === contact.id);
  const invoices = data.invoices.filter((i) => i.contactId === contact.id);
  const activities = getActivitiesForContact(contact.id);

  return (
    <CrmLayout>
      <CrmHeader
        title={contact.name}
        subtitle={contact.phone}
        actions={
          <div className="flex gap-2 flex-wrap">
            <a href={`tel:${contact.phone}`} className="p-2 border rounded-lg bg-white" title="Call"><Phone size={18} /></a>
            <a href={`sms:${contact.phone}`} className="p-2 border rounded-lg bg-white" title="Text"><MessageSquare size={18} /></a>
            <a href={`mailto:${contact.email}`} className="p-2 border rounded-lg bg-white" title="Email"><Mail size={18} /></a>
            <Link href={`/contacts/${contact.id}/edit`} className="px-3 py-1.5 text-sm border rounded-lg bg-white">Edit</Link>
            <Link href={`/quotes/new?contactId=${contact.id}`} className="px-3 py-1.5 text-sm bg-primary-600 text-white rounded-lg">New Quote</Link>
            <Link href={`/jobs/new?contactId=${contact.id}`} className="px-3 py-1.5 text-sm border rounded-lg bg-white">New Job</Link>
          </div>
        }
      />
      <main className="flex-1 p-4 sm:p-6 max-w-4xl">
        <nav className="flex gap-1 border-b mb-6 overflow-x-auto">
          {(['Details', 'Jobs', 'Quotes', 'Invoices', 'Notes', 'Activity'] as Tab[]).map((t) => (
            <button key={t} type="button" onClick={() => setTab(t)} className={`px-3 py-2 text-sm border-b-2 -mb-px whitespace-nowrap ${tab === t ? 'border-primary-600 text-primary-600' : 'text-slate-500'}`}>{t}</button>
          ))}
        </nav>

        {tab === 'Details' && (
          <section className="bg-white rounded-xl border p-5 text-sm space-y-2">
            <p><span className="text-slate-500">Email:</span> {contact.email}</p>
            <p><span className="text-slate-500">Phone:</span> {contact.phone}</p>
            <p><span className="text-slate-500">Address:</span> {contact.address}</p>
            <p><span className="text-slate-500">Tags:</span> {contact.tags.join(', ') || '—'}</p>
          </section>
        )}
        {tab === 'Jobs' && (
          <ul className="bg-white rounded-xl border divide-y text-sm">
            {jobs.map((j) => <li key={j.id} className="p-3 flex justify-between"><Link href={`/jobs/${j.id}`} className="text-primary-600">{j.title}</Link><StatusBadge status={j.status} /></li>)}
          </ul>
        )}
        {tab === 'Quotes' && (
          <ul className="bg-white rounded-xl border divide-y text-sm">
            {quotes.map((q) => <li key={q.id} className="p-3 flex justify-between"><Link href={`/quotes/${q.id}`} className="text-primary-600">{q.number}</Link><span>{formatMoney(q.total)}</span></li>)}
          </ul>
        )}
        {tab === 'Invoices' && (
          <ul className="bg-white rounded-xl border divide-y text-sm">
            {invoices.map((i) => <li key={i.id} className="p-3 flex justify-between"><Link href={`/invoices/${i.id}`} className="text-primary-600">{i.number}</Link><StatusBadge status={i.status} /></li>)}
          </ul>
        )}
        {tab === 'Notes' && (
          <section className="bg-white rounded-xl border p-5 text-sm">{contact.notes || 'No notes.'}</section>
        )}
        {tab === 'Activity' && (
          <ul className="bg-white rounded-xl border divide-y text-sm">
            {activities.map((a) => (
              <li key={a.id} className="p-3">
                <p>{a.description}</p>
                <p className="text-xs text-slate-400">{formatRelative(a.occurredAt)}</p>
              </li>
            ))}
          </ul>
        )}
      </main>
    </CrmLayout>
  );
}
