'use client';

import CrmLayout from '@/components/crm/layout/CrmLayout';
import CrmHeader from '@/components/crm/layout/CrmHeader';
import Link from 'next/link';
import { Briefcase, FileText, Receipt, Clock, Calendar, Plus, Users } from 'lucide-react';
import { useCrm } from '@/lib/crm/useCrm';
import {
  formatDateTime,
  formatRelative,
  getContactName,
  jobsThisWeek,
  openQuotes,
  unpaidInvoices,
} from '@/lib/crm/helpers';

export default function DashboardPage() {
  const { data } = useCrm();
  const weekJobs = jobsThisWeek(data.jobs);
  const openQ = openQuotes(data.quotes);
  const unpaid = unpaidInvoices(data.invoices);

  const upcoming = [
    ...data.jobs
      .filter((j) => j.scheduledAt && j.status !== 'Completed')
      .map((j) => ({
        kind: 'Job' as const,
        title: j.title,
        at: j.scheduledAt!,
        href: `/jobs/${j.id}`,
        contact: getContactName(j.contactId),
      })),
    ...data.tasks
      .filter((t) => t.dueDate && t.status !== 'Done')
      .map((t) => ({
        kind: 'Task' as const,
        title: t.title,
        at: `${t.dueDate}T09:00:00Z`,
        href: `/tasks/${t.id}`,
        contact: '',
      })),
  ]
    .sort((a, b) => new Date(a.at).getTime() - new Date(b.at).getTime())
    .slice(0, 5);

  const metrics = [
    { label: 'Jobs this week', value: weekJobs.length, icon: Briefcase, color: 'bg-blue-500' },
    { label: 'Open quotes', value: openQ.length, icon: FileText, color: 'bg-violet-500' },
    { label: 'Unpaid invoices', value: unpaid.length, icon: Receipt, color: 'bg-red-500' },
    { label: 'Remaining call minutes/credits', value: data.business.callCreditsRemaining, icon: Clock, color: 'bg-amber-500' },
  ];

  return (
    <CrmLayout>
      <CrmHeader title="Dashboard" subtitle={`${data.business.name} — basic business metrics and activity`} />
      <main className="flex-1 p-4 sm:p-6 space-y-6">
        <div className="flex flex-wrap gap-2">
          <Link href="/jobs/new" className="inline-flex items-center gap-2 px-4 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg"><Plus size={16} /> New Job</Link>
          <Link href="/quotes/new" className="inline-flex items-center gap-2 px-4 py-2 bg-white border text-sm rounded-lg"><FileText size={16} /> New Quote</Link>
          <Link href="/contacts/new" className="inline-flex items-center gap-2 px-4 py-2 bg-white border text-sm rounded-lg"><Users size={16} /> New Contact</Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {metrics.map((m) => {
            const Icon = m.icon;
            return (
              <div key={m.label} className="bg-white rounded-xl border p-5 shadow-sm">
                <div className="flex justify-between">
                  <div>
                    <p className="text-sm text-slate-500">{m.label}</p>
                    <p className="text-2xl font-bold mt-1">{m.value}</p>
                  </div>
                  <div className={`p-2 rounded-lg ${m.color} text-white`}><Icon size={20} /></div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <section className="bg-white rounded-xl border">
            <div className="p-4 border-b flex justify-between items-center">
              <h2 className="font-semibold">Upcoming jobs/tasks</h2>
              <Link href="/schedule" className="text-sm text-primary-600">Schedule</Link>
            </div>
            <ul className="divide-y">
              {upcoming.length === 0 ? (
                <li className="p-6 text-sm text-slate-500 text-center">Nothing scheduled</li>
              ) : (
                upcoming.map((u, i) => (
                  <li key={i}>
                    <Link href={u.href} className="flex justify-between p-4 hover:bg-slate-50">
                      <div>
                        <p className="font-medium text-sm">{u.title}</p>
                        <p className="text-xs text-slate-500">{u.kind}{u.contact ? ` · ${u.contact}` : ''}</p>
                      </div>
                      <span className="text-xs text-slate-500">{formatDateTime(u.at)}</span>
                    </Link>
                  </li>
                ))
              )}
            </ul>
          </section>
          <section className="bg-white rounded-xl border">
            <h2 className="p-4 border-b font-semibold">Basic activity overview</h2>
            <ul className="divide-y max-h-80 overflow-y-auto">
              {data.activities.slice(0, 10).map((a) => (
                <li key={a.id} className="p-4">
                  <p className="text-sm">{a.description}</p>
                  <p className="text-xs text-slate-400 mt-1">{formatRelative(a.occurredAt)}</p>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </main>
    </CrmLayout>
  );
}
