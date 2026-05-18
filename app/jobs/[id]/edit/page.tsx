'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import CrmLayout from '@/components/crm/layout/CrmLayout';
import CrmHeader from '@/components/crm/layout/CrmHeader';
import { useCrm } from '@/lib/crm/useCrm';
import { useToast } from '@/components/crm/providers/ToastProvider';
import { addActivity } from '@/lib/crm/store';
import type { JobStatus } from '@/lib/crm/types';

export default function EditJobPage() {
  const params = useParams();
  const router = useRouter();
  const { data, update } = useCrm();
  const { toast } = useToast();
  const job = data.jobs.find((j) => j.id === params.id);

  const [title, setTitle] = useState(job?.title ?? '');
  const [status, setStatus] = useState<JobStatus>(job?.status ?? 'New');
  const [notes, setNotes] = useState(job?.notes ?? '');

  if (!job) {
    return (
      <CrmLayout>
        <CrmHeader title="Jobs" />
        <main className="p-6"><p className="text-slate-500">Job not found.</p></main>
      </CrmLayout>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    update((s) =>
      addActivity(
        {
          ...s,
          jobs: s.jobs.map((j) => (j.id === job.id ? { ...j, title: title.trim(), status, notes: notes.trim() } : j)),
        },
        { description: `Job updated — ${title.trim()}`, entityType: 'Job', entityId: job.id }
      )
    );
    toast('Job saved');
    router.push(`/jobs/${job.id}`);
  };

  return (
    <CrmLayout>
      <CrmHeader title="Jobs" subtitle={`Edit: ${job.title}`} />
      <main className="flex-1 p-4 sm:p-6 max-w-xl">
        <form className="bg-white rounded-xl border border-slate-200 p-6 space-y-4" onSubmit={handleSubmit}>
          <label className="block text-sm font-medium">Title<input required value={title} onChange={(e) => setTitle(e.target.value)} className="mt-1 w-full border rounded-lg px-3 py-2 text-sm" /></label>
          <label className="block text-sm font-medium">Status
            <select value={status} onChange={(e) => setStatus(e.target.value as JobStatus)} className="mt-1 w-full border rounded-lg px-3 py-2 text-sm">
              {(['New', 'Quoted', 'Scheduled', 'In Progress', 'Completed'] as JobStatus[]).map((s) => <option key={s}>{s}</option>)}
            </select>
          </label>
          <label className="block text-sm font-medium">Notes<textarea value={notes} onChange={(e) => setNotes(e.target.value)} className="mt-1 w-full border rounded-lg px-3 py-2 text-sm" rows={3} /></label>
          <p className="flex gap-2">
            <button type="submit" className="px-4 py-2 bg-primary-600 text-white text-sm rounded-lg">Save</button>
            <Link href={`/jobs/${job.id}`} className="px-4 py-2 border text-sm rounded-lg">Cancel</Link>
          </p>
        </form>
      </main>
    </CrmLayout>
  );
}
