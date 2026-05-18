'use client';

import { useMemo, useState } from 'react';
import CrmLayout from '@/components/crm/layout/CrmLayout';
import CrmHeader from '@/components/crm/layout/CrmHeader';
import PageHeader from '@/components/crm/ui/PageHeader';
import DraggableKanban, { KanbanCardMeta } from '@/components/crm/ui/DraggableKanban';
import FilterChips from '@/components/crm/ui/FilterChips';
import StatusBadge from '@/components/crm/ui/StatusBadge';
import EmptyState from '@/components/crm/ui/EmptyState';
import { useCrm } from '@/lib/crm/useCrm';
import type { Job, JobStatus } from '@/lib/crm/types';
import { formatDateTime, formatMoney, getContactName } from '@/lib/crm/helpers';
import { addActivity } from '@/lib/crm/store';
import { useToast } from '@/components/crm/providers/ToastProvider';
import Link from 'next/link';

const JOB_COLUMNS: JobStatus[] = ['New', 'Quoted', 'Scheduled', 'In Progress', 'Completed'];
const STATUS_OPTIONS = JOB_COLUMNS.map((s) => ({ value: s, label: s }));

export default function JobsPage() {
  const { data, update } = useCrm();
  const { toast } = useToast();
  const [view, setView] = useState<'board' | 'list'>('board');
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    return data.jobs.filter((j) => {
      if (statusFilter && j.status !== statusFilter) return false;
      if (search) {
        const q = search.toLowerCase();
        const hay = `${j.title} ${getContactName(j.contactId)} ${j.address}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [data.jobs, statusFilter, search]);

  const columns = JOB_COLUMNS.map((status) => ({
    status,
    items: filtered.filter((j) => j.status === status),
  }));

  const handleStatusChange = (itemId: string, newStatus: string) => {
    update((s) => {
      const jobs = s.jobs.map((j) =>
        j.id === itemId ? { ...j, status: newStatus as JobStatus } : j
      );
      return addActivity({ ...s, jobs }, {
        description: `Job moved to ${newStatus}`,
        entityType: 'Job',
        entityId: itemId,
      });
    });
    toast('Job status updated');
  };

  return (
    <CrmLayout>
      <CrmHeader title="Jobs" subtitle="Drag cards between columns to update status" />
      <main className="flex-1 p-4 sm:p-6">
        <PageHeader title="Jobs" actionLabel="New Job" actionHref="/jobs/new" />
        <input
          type="search"
          placeholder="Search jobs..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full max-w-md mb-3 border border-slate-200 rounded-lg px-3 py-2 text-sm"
        />
        <FilterChips options={STATUS_OPTIONS} value={statusFilter} onChange={setStatusFilter} />
        <div className="flex gap-2 mb-4">
          <button type="button" onClick={() => setView('board')} className={`px-3 py-1.5 text-sm rounded-lg ${view === 'board' ? 'bg-primary-600 text-white' : 'bg-white border'}`}>Board</button>
          <button type="button" onClick={() => setView('list')} className={`px-3 py-1.5 text-sm rounded-lg ${view === 'list' ? 'bg-primary-600 text-white' : 'bg-white border'}`}>List</button>
        </div>

        {filtered.length === 0 ? (
          <EmptyState title="No jobs found" actionLabel="New Job" actionHref="/jobs/new" />
        ) : view === 'board' ? (
          <DraggableKanban<Job>
            columns={columns}
            getHref={(j) => `/jobs/${j.id}`}
            onStatusChange={handleStatusChange}
            renderCard={(job) => (
              <KanbanCardMeta
                title={job.title}
                subtitle={getContactName(job.contactId)}
                meta={`${formatMoney(job.total)}${job.scheduledAt ? ` · ${formatDateTime(job.scheduledAt)}` : ''}`}
              />
            )}
          />
        ) : (
          <div className="bg-white rounded-xl border overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-slate-600">
                <tr>
                  <th className="p-3">Title</th>
                  <th className="p-3">Contact</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Scheduled</th>
                  <th className="p-3 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filtered.map((job) => (
                  <tr key={job.id} className="hover:bg-slate-50">
                    <td className="p-3"><Link href={`/jobs/${job.id}`} className="text-primary-600 font-medium">{job.title}</Link></td>
                    <td className="p-3">{getContactName(job.contactId)}</td>
                    <td className="p-3"><StatusBadge status={job.status} /></td>
                    <td className="p-3">{formatDateTime(job.scheduledAt)}</td>
                    <td className="p-3 text-right">{formatMoney(job.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </CrmLayout>
  );
}
