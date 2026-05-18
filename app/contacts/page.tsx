'use client';

import { useState } from 'react';
import Link from 'next/link';
import CrmLayout from '@/components/crm/layout/CrmLayout';
import CrmHeader from '@/components/crm/layout/CrmHeader';
import PageHeader from '@/components/crm/ui/PageHeader';
import { useCrm } from '@/lib/crm/useCrm';
import { formatRelative } from '@/lib/crm/helpers';

export default function ContactsPage() {
  const { data } = useCrm();
  const [q, setQ] = useState('');
  const filtered = data.contacts.filter(
    (c) =>
      c.name.toLowerCase().includes(q.toLowerCase()) ||
      c.email.toLowerCase().includes(q.toLowerCase()) ||
      c.phone.includes(q)
  );

  return (
    <CrmLayout>
      <CrmHeader title="Contacts" subtitle="Customer database" />
      <main className="flex-1 p-4 sm:p-6">
        <PageHeader title="Contacts" actionLabel="New Contact" actionHref="/contacts/new" />
        <input
          type="search"
          placeholder="Search contacts..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="w-full max-w-md mb-4 border border-slate-200 rounded-lg px-3 py-2 text-sm"
        />
        <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-600 text-left">
              <tr>
                <th className="p-3 font-medium">Name</th>
                <th className="p-3 font-medium hidden sm:table-cell">Phone</th>
                <th className="p-3 font-medium hidden md:table-cell">Email</th>
                <th className="p-3 font-medium hidden lg:table-cell">Tags</th>
                <th className="p-3 font-medium">Last activity</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50">
                  <td className="p-3">
                    <Link href={`/contacts/${c.id}`} className="font-medium text-primary-600 hover:underline">{c.name}</Link>
                    <p className="text-xs text-slate-500 sm:hidden">{c.phone}</p>
                  </td>
                  <td className="p-3 hidden sm:table-cell text-slate-600">{c.phone}</td>
                  <td className="p-3 hidden md:table-cell text-slate-600">{c.email}</td>
                  <td className="p-3 hidden lg:table-cell">
                    <span className="text-xs text-slate-500">{c.tags.join(', ')}</span>
                  </td>
                  <td className="p-3 text-slate-500 text-xs">{formatRelative(c.lastActivityAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </main>
    </CrmLayout>
  );
}
