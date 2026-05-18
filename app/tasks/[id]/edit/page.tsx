'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import CrmLayout from '@/components/crm/layout/CrmLayout';
import CrmHeader from '@/components/crm/layout/CrmHeader';
import { useCrm } from '@/lib/crm/useCrm';
import { useToast } from '@/components/crm/providers/ToastProvider';
import { updateCrmState, addActivity } from '@/lib/crm/store';
import type { Task, TaskStatus } from '@/lib/crm/types';

export default function EditTaskPage() {
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const { data } = useCrm();
  const existing = data.tasks.find((t) => t.id === params.id);

  const [title, setTitle] = useState(existing?.title ?? '');
  const [status, setStatus] = useState<TaskStatus>(existing?.status ?? 'To Do');
  const [dueDate, setDueDate] = useState(existing?.dueDate ?? '');
  const [priority, setPriority] = useState<Task['priority']>(existing?.priority ?? 'Medium');
  const [jobId, setJobId] = useState(existing?.jobId ?? '');
  const [notes, setNotes] = useState(existing?.notes ?? '');

  if (!existing) {
    return (
      <CrmLayout>
        <CrmHeader title="Tasks" />
        <main className="p-6"><p className="text-slate-500">Task not found.</p></main>
      </CrmLayout>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateCrmState((s) =>
      addActivity(
        {
          ...s,
          tasks: s.tasks.map((t) =>
            t.id === existing.id
              ? {
                  ...t,
                  title: title.trim(),
                  status,
                  dueDate: dueDate || null,
                  priority,
                  jobId: jobId || undefined,
                  notes: notes.trim(),
                }
              : t
          ),
        },
        { description: `Task updated: ${title.trim()}`, entityType: 'Task', entityId: existing.id }
      )
    );
    toast('Task updated', 'success');
    router.push(`/tasks/${existing.id}`);
  };

  const inputCls = 'mt-1 w-full border border-slate-200 rounded-lg px-3 py-2 text-sm';

  return (
    <CrmLayout>
      <CrmHeader title="Tasks" subtitle={`Edit: ${existing.title}`} />
      <main className="flex-1 p-4 sm:p-6 max-w-xl">
        <form className="bg-white rounded-xl border border-slate-200 p-6 space-y-4" onSubmit={handleSubmit}>
          <label className="block text-sm font-medium text-slate-700">
            Title
            <input value={title} onChange={(e) => setTitle(e.target.value)} className={inputCls} required />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Status
            <select value={status} onChange={(e) => setStatus(e.target.value as TaskStatus)} className={inputCls}>
              <option>To Do</option>
              <option>In Progress</option>
              <option>Done</option>
            </select>
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Due date
            <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className={inputCls} />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Priority
            <select value={priority} onChange={(e) => setPriority(e.target.value as Task['priority'])} className={inputCls}>
              <option>Low</option>
              <option>Medium</option>
              <option>High</option>
            </select>
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Linked job
            <select value={jobId} onChange={(e) => setJobId(e.target.value)} className={inputCls}>
              <option value="">None</option>
              {data.jobs.map((j) => (
                <option key={j.id} value={j.id}>{j.title}</option>
              ))}
            </select>
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Notes
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} className={inputCls} rows={3} />
          </label>
          <p className="flex gap-2 pt-2">
            <button type="submit" className="px-4 py-2 bg-primary-600 text-white text-sm rounded-lg">Save</button>
            <Link href={`/tasks/${existing.id}`} className="px-4 py-2 border border-slate-200 text-sm rounded-lg">Cancel</Link>
          </p>
        </form>
      </main>
    </CrmLayout>
  );
}
