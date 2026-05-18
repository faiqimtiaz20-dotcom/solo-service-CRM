'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import CrmLayout from '@/components/crm/layout/CrmLayout';
import CrmHeader from '@/components/crm/layout/CrmHeader';
import PageHeader from '@/components/crm/ui/PageHeader';
import StatusBadge from '@/components/crm/ui/StatusBadge';
import FilterChips from '@/components/crm/ui/FilterChips';
import { useCrm } from '@/lib/crm/useCrm';
import { formatMoney, getContactName, formatDate } from '@/lib/crm/helpers';

const STATUS_OPTS = ['Draft', 'Sent', 'Accepted', 'Declined', 'Expired'].map((s) => ({ value: s, label: s }));

export default function QuotesPage() {
  const { data } = useCrm();
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const filtered = useMemo(() => {
    return data.quotes.filter((q) => {
      if (status && q.status !== status) return false;
      if (search) {
        const hay = `${q.number} ${getContactName(q.contactId)}`.toLowerCase();
        if (!hay.includes(search.toLowerCase())) return false;
      }
      return true;
    });
  }, [data.quotes, status, search]);

  return (
    <CrmLayout>
      <CrmHeader title="Quotes" subtitle="Create and send quotes to clients" />
      <main className="flex-1 p-4 sm:p-6 w-full">
        <PageHeader title="Quotes" actionLabel="New Quote" actionHref="/quotes/new" />
        <input
          type="search"
          placeholder="Search quotes..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full mb-3 border border-slate-200 rounded-lg px-3 py-2 text-sm"
        />
        <FilterChips options={STATUS_OPTS} value={status} onChange={setStatus} />
        <section className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden mt-4">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-slate-600">
              <tr>
                <th className="p-3">Number</th><th className="p-3">Contact</th><th className="p-3">Status</th>
                <th className="p-3">Valid until</th><th className="p-3 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-sm text-slate-500">
                    No quotes found.
                  </td>
                </tr>
              )}
              {filtered.map((q) => (
                <tr key={q.id} className="hover:bg-slate-50">
                  <td className="p-3"><Link href={`/quotes/${q.id}`} className="text-primary-600 font-medium">{q.number}</Link></td>
                  <td className="p-3">{getContactName(q.contactId)}</td>
                  <td className="p-3"><StatusBadge status={q.status} /></td>
                  <td className="p-3">{formatDate(q.validUntil)}</td>
                  <td className="p-3 text-right">{formatMoney(q.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </main>
    </CrmLayout>
  );
}
