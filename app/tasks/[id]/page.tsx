'use client';

import { useParams } from 'next/navigation';
import Link from 'next/link';
import CrmLayout from '@/components/crm/layout/CrmLayout';
import CrmHeader from '@/components/crm/layout/CrmHeader';
import StatusBadge from '@/components/crm/ui/StatusBadge';
import { useCrm } from '@/lib/crm/useCrm';
import { getJob, formatDate } from '@/lib/crm/helpers';

export default function TaskDetailPage() {
  const params = useParams();
  const { data } = useCrm();
  const task = data.tasks.find((t) => t.id === params.id);

  if (!task) {
    return (
      <CrmLayout>
        <CrmHeader title="Tasks" />
        <main className="p-6"><p className="text-slate-500">Task not found.</p></main>
      </CrmLayout>
    );
  }

  const job = task.jobId ? getJob(task.jobId) : undefined;

  return (
    <CrmLayout>
      <CrmHeader
        title="Tasks"
        subtitle={task.title}
        actions={
          <Link href={`/tasks/${task.id}/edit`} className="px-3 py-1.5 text-sm border border-slate-200 rounded-lg bg-white">
            Edit
          </Link>
        }
      />
      <main className="flex-1 p-4 sm:p-6 max-w-2xl">
        <section className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
          <div className="flex items-center gap-2 flex-wrap">
            <StatusBadge status={task.status} />
            <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">{task.priority} priority</span>
          </div>
          <dl className="grid sm:grid-cols-2 gap-3 text-sm">
            <div>
              <dt className="text-slate-500">Due date</dt>
              <dd>{formatDate(task.dueDate)}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Linked job</dt>
              <dd>
                {job ? (
                  <Link href={`/jobs/${job.id}`} className="text-primary-600 hover:underline">{job.title}</Link>
                ) : (
                  '—'
                )}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-slate-500">Notes</dt>
              <dd>{task.notes || '—'}</dd>
            </div>
          </dl>
        </section>
        <p className="mt-4">
          <Link href="/tasks" className="text-sm text-primary-600 hover:underline">← Back to tasks</Link>
        </p>
      </main>
    </CrmLayout>
  );
}
