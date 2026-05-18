'use client';

import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import CrmLayout from '@/components/crm/layout/CrmLayout';
import CrmHeader from '@/components/crm/layout/CrmHeader';
import { useCrm } from '@/lib/crm/useCrm';

export default function SearchPage() {
  const params = useSearchParams();
  const { data } = useCrm();
  const q = (params.get('q') ?? '').toLowerCase();

  const contacts = data.contacts.filter((c) => c.name.toLowerCase().includes(q));
  const jobs = data.jobs.filter((j) => j.title.toLowerCase().includes(q));
  const quotes = data.quotes.filter((x) => x.number.toLowerCase().includes(q));
  const invoices = data.invoices.filter((x) => x.number.toLowerCase().includes(q));

  return (
    <CrmLayout>
      <CrmHeader title="Search" />
      <main className="flex-1 p-4 sm:p-6 max-w-2xl space-y-6">
        <form action="/search" method="get">
          <input name="q" defaultValue={params.get('q') ?? ''} placeholder="Search..." className="w-full border rounded-lg px-3 py-2 text-sm" />
        </form>
        {q && (
          <>
            <Section title="Contacts" items={contacts.map((c) => ({ href: `/contacts/${c.id}`, label: c.name }))} />
            <Section title="Jobs" items={jobs.map((j) => ({ href: `/jobs/${j.id}`, label: j.title }))} />
            <Section title="Quotes" items={quotes.map((x) => ({ href: `/quotes/${x.id}`, label: x.number }))} />
            <Section title="Invoices" items={invoices.map((x) => ({ href: `/invoices/${x.id}`, label: x.number }))} />
          </>
        )}
      </main>
    </CrmLayout>
  );
}

function Section({ title, items }: { title: string; items: { href: string; label: string }[] }) {
  if (items.length === 0) return null;
  return (
    <section>
      <h2 className="font-semibold text-slate-900 mb-2">{title}</h2>
      <ul className="bg-white rounded-xl border divide-y text-sm">
        {items.map((item) => (
          <li key={item.href}><Link href={item.href} className="block p-3 text-primary-600 hover:bg-slate-50">{item.label}</Link></li>
        ))}
      </ul>
    </section>
  );
}
