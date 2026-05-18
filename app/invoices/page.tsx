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

const STATUS_OPTS = ['Draft', 'Sent', 'Paid', 'Overdue', 'Cancelled'].map((s) => ({
  value: s,
  label: s,
}));

export default function InvoicesPage() {
  const { data } = useCrm();
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const filtered = useMemo(() => {
    return data.invoices.filter((i) => {
      if (status && i.status !== status) return false;
      if (search) {
        const hay = `${i.number} ${getContactName(i.contactId)}`.toLowerCase();
        if (!hay.includes(search.toLowerCase())) return false;
      }
      return true;
    });
  }, [data.invoices, status, search]);

  return (
    <CrmLayout>
      <CrmHeader title="Invoices" subtitle="Bill clients and track payments" />
      <main className="flex-1 p-4 sm:p-6 w-full">
        <PageHeader title="Invoices" actionLabel="New Invoice" actionHref="/invoices/new" />
        <input
          type="search"
          placeholder="Search invoices..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full mb-3 border border-slate-200 rounded-lg px-3 py-2 text-sm"
        />
        <FilterChips options={STATUS_OPTS} value={status} onChange={setStatus} />
        <section className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden mt-4">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-slate-600">
              <tr>
                <th className="p-3">Number</th>
                <th className="p-3">Contact</th>
                <th className="p-3">Status</th>
                <th className="p-3">Due</th>
                <th className="p-3 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-sm text-slate-500">
                    No invoices found.
                  </td>
                </tr>
              )}
              {filtered.map((inv) => (
                <tr key={inv.id} className="hover:bg-slate-50">
                  <td className="p-3">
                    <Link href={`/invoices/${inv.id}`} className="text-primary-600 font-medium">
                      {inv.number}
                    </Link>
                  </td>
                  <td className="p-3">{getContactName(inv.contactId)}</td>
                  <td className="p-3">
                    <StatusBadge status={inv.status} />
                  </td>
                  <td className="p-3">{formatDate(inv.dueDate)}</td>
                  <td className="p-3 text-right">{formatMoney(inv.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </main>
    </CrmLayout>
  );
}
