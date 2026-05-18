'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useState, useMemo } from 'react';
import CrmLayout from '@/components/crm/layout/CrmLayout';
import CrmHeader from '@/components/crm/layout/CrmHeader';
import { useCrm } from '@/lib/crm/useCrm';
import { useToast } from '@/components/crm/providers/ToastProvider';
import { uid, addActivity } from '@/lib/crm/store';
import type { Job, JobStatus } from '@/lib/crm/types';
import { getQuote, getContact } from '@/lib/crm/helpers';

export default function NewJobPage() {
  const params = useSearchParams();
  const router = useRouter();
  const { data, update } = useCrm();
  const { toast } = useToast();

  const quote = params.get('quoteId') ? getQuote(params.get('quoteId')!) : undefined;
  const contactParam = params.get('contactId');
  const contactFromQuote = quote ? getContact(quote.contactId) : contactParam ? getContact(contactParam) : undefined;
  const dateParam = params.get('date');

  const [title, setTitle] = useState(quote?.lineItems[0]?.description ?? '');
  const [contactId, setContactId] = useState(quote?.contactId ?? contactParam ?? data.contacts[0]?.id ?? '');
  const [status, setStatus] = useState<JobStatus>(quote ? 'Quoted' : 'New');
  const [address, setAddress] = useState(contactFromQuote?.address ?? '');
  const [description, setDescription] = useState(quote?.notes ?? '');
  const [scheduledAt, setScheduledAt] = useState(dateParam ? dateParam.slice(0, 16) : '');
  const [notes, setNotes] = useState('');
  const [total, setTotal] = useState(quote?.subtotal ?? 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const job: Job = {
      id: uid('j'),
      title,
      contactId,
      status,
      scheduledAt: scheduledAt ? new Date(scheduledAt).toISOString() : null,
      address,
      description,
      notes,
      total: Number(total),
      quoteId: quote?.id,
      checklist: [],
      photos: [],
      lineItems: quote?.lineItems,
      createdAt: new Date().toISOString(),
    };
    update((s) => addActivity({ ...s, jobs: [job, ...s.jobs] }, { description: `Job created — ${title}`, entityType: 'Job', entityId: job.id }));
    toast('Job created');
    router.push(`/jobs/${job.id}`);
  };

  return (
    <CrmLayout>
      <CrmHeader title="Jobs" subtitle="New Job" />
      <main className="flex-1 p-4 sm:p-6 max-w-xl">
        {quote && <p className="text-sm text-primary-700 bg-primary-50 border border-primary-100 rounded-lg p-3 mb-4">Prefilled from quote {quote.number}</p>}
        <form className="bg-white rounded-xl border p-6 space-y-4" onSubmit={handleSubmit}>
          <label className="block text-sm font-medium">Title<input required value={title} onChange={(e) => setTitle(e.target.value)} className="mt-1 w-full border rounded-lg px-3 py-2 text-sm" /></label>
          <label className="block text-sm font-medium">Contact
            <select value={contactId} onChange={(e) => { setContactId(e.target.value); setAddress(getContact(e.target.value)?.address ?? ''); }} className="mt-1 w-full border rounded-lg px-3 py-2 text-sm">
              {data.contacts.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
          <label className="block text-sm font-medium">Status
            <select value={status} onChange={(e) => setStatus(e.target.value as JobStatus)} className="mt-1 w-full border rounded-lg px-3 py-2 text-sm">
              {['New', 'Quoted', 'Scheduled', 'In Progress', 'Completed'].map((s) => <option key={s}>{s}</option>)}
            </select>
          </label>
          <label className="block text-sm font-medium">Scheduled<input type="datetime-local" value={scheduledAt} onChange={(e) => setScheduledAt(e.target.value)} className="mt-1 w-full border rounded-lg px-3 py-2 text-sm" /></label>
          <label className="block text-sm font-medium">Service address<input value={address} onChange={(e) => setAddress(e.target.value)} className="mt-1 w-full border rounded-lg px-3 py-2 text-sm" /></label>
          <label className="block text-sm font-medium">Total ($)<input type="number" value={total} onChange={(e) => setTotal(Number(e.target.value))} className="mt-1 w-full border rounded-lg px-3 py-2 text-sm" /></label>
          <label className="block text-sm font-medium">Description<textarea value={description} onChange={(e) => setDescription(e.target.value)} className="mt-1 w-full border rounded-lg px-3 py-2 text-sm" rows={2} /></label>
          <label className="block text-sm font-medium">Notes<textarea value={notes} onChange={(e) => setNotes(e.target.value)} className="mt-1 w-full border rounded-lg px-3 py-2 text-sm" rows={2} /></label>
          <p className="flex gap-2 pt-2">
            <button type="submit" className="px-4 py-2 bg-primary-600 text-white text-sm rounded-lg">Save</button>
            <Link href="/jobs" className="px-4 py-2 border text-sm rounded-lg">Cancel</Link>
          </p>
        </form>
      </main>
    </CrmLayout>
  );
}
