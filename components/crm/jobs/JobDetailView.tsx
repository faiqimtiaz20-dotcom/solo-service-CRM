'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  CheckSquare,
  ChevronRight,
  Clock,
  ExternalLink,
  FileText,
  Mail,
  MapPin,
  MessageSquare,
  MoreHorizontal,
  Phone,
  Receipt,
  Sparkles,
} from 'lucide-react';
import CrmLayout from '@/components/crm/layout/CrmLayout';
import CrmHeader from '@/components/crm/layout/CrmHeader';
import StatusBadge from '@/components/crm/ui/StatusBadge';
import Modal from '@/components/crm/ui/Modal';
import JobPhotoGallery from '@/components/crm/jobs/JobPhotoGallery';
import { useToast } from '@/components/crm/providers/ToastProvider';
import { useCrm } from '@/lib/crm/useCrm';
import { addActivity } from '@/lib/crm/store';
import {
  formatDate,
  formatDateTime,
  formatMoney,
  formatRelative,
  getActivitiesForJob,
  getContact,
  getContactName,
  getQuote,
} from '@/lib/crm/helpers';
import type { JobStatus } from '@/lib/crm/types';
import type { LucideIcon } from 'lucide-react';

const JOB_STATUSES: JobStatus[] = ['New', 'Quoted', 'Scheduled', 'In Progress', 'Completed'];
type Tab = 'Overview' | 'Checklist' | 'Photos' | 'Activity';

function initials(name: string) {
  return name
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

function Panel({
  title,
  icon: Icon,
  children,
  className = '',
}: {
  title: string;
  icon?: LucideIcon;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`rounded-2xl bg-white shadow-sm ring-1 ring-slate-900/[0.06] overflow-hidden ${className}`}
    >
      <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-2.5">
        {Icon && (
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
            <Icon size={16} />
          </span>
        )}
        <h2 className="font-semibold text-slate-900 text-[15px]">{title}</h2>
      </div>
      <div className="p-5">{children}</div>
    </section>
  );
}

interface JobDetailViewProps {
  jobId: string;
}

export default function JobDetailView({ jobId }: JobDetailViewProps) {
  const { data, update } = useCrm();
  const { toast } = useToast();
  const job = data.jobs.find((j) => j.id === jobId);
  const [tab, setTab] = useState<Tab>('Overview');
  const [completeOpen, setCompleteOpen] = useState(false);

  const contact = job ? getContact(job.contactId) : undefined;
  const quote = job?.quoteId ? getQuote(job.quoteId) : undefined;
  const activities = useMemo(() => (job ? getActivitiesForJob(job.id) : []), [job, data.activities]);
  const linkedTasks = useMemo(
    () => (job ? data.tasks.filter((t) => t.jobId === job.id) : []),
    [job, data.tasks]
  );
  const linkedInvoices = useMemo(
    () => (job ? data.invoices.filter((i) => i.jobId === job.id) : []),
    [job, data.invoices]
  );

  const checklistDone = job?.checklist.filter((c) => c.done).length ?? 0;
  const checklistTotal = job?.checklist.length ?? 0;
  const checklistPct = checklistTotal ? Math.round((checklistDone / checklistTotal) * 100) : 0;
  const tabs: Tab[] = ['Overview', 'Checklist', 'Photos', 'Activity'];

  const handleStatusChange = (newStatus: JobStatus) => {
    if (!job || newStatus === job.status) return;
    update((s) => {
      const jobs = s.jobs.map((j) => (j.id === job.id ? { ...j, status: newStatus } : j));
      return addActivity({ ...s, jobs }, {
        description: `Status changed to ${newStatus}`,
        entityType: 'Job',
        entityId: job.id,
      });
    });
    toast('Job status updated');
  };

  const toggleChecklist = (itemId: string) => {
    if (!job) return;
    update((s) => {
      const current = s.jobs.find((j) => j.id === job.id);
      const item = current?.checklist.find((c) => c.id === itemId);
      if (!current || !item) return s;
      const willBeDone = !item.done;
      const jobs = s.jobs.map((j) =>
        j.id !== job.id
          ? j
          : {
              ...j,
              checklist: j.checklist.map((c) =>
                c.id === itemId ? { ...c, done: willBeDone } : c
              ),
            }
      );
      let next = { ...s, jobs };
      if (willBeDone) {
        next = addActivity(next, {
          description: `Checklist completed — ${item.label}`,
          entityType: 'Job',
          entityId: job.id,
        });
      }
      return next;
    });
  };

  const completeJob = () => {
    if (!job) return;
    handleStatusChange('Completed');
    setCompleteOpen(false);
  };

  if (!job) {
    return (
      <CrmLayout>
        <CrmHeader title="Jobs" />
        <main className="p-6 max-w-lg mx-auto text-center">
          <div className="rounded-2xl bg-white p-8 shadow-sm ring-1 ring-slate-900/5">
            <p className="text-slate-600 font-medium">Job not found</p>
            <Link
              href="/jobs"
              className="inline-flex items-center gap-2 mt-4 text-sm text-primary-600 font-medium hover:text-primary-700"
            >
              <ArrowLeft size={16} /> Back to jobs
            </Link>
          </div>
        </main>
      </CrmLayout>
    );
  }

  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(job.address)}`;
  const lineItems = job.lineItems?.length
    ? job.lineItems
    : [{ id: 'default', description: job.description || job.title, quantity: 1, unitPrice: job.total }];
  return (
    <CrmLayout>
      <CrmHeader
        title={job.title}
        subtitle={`${getContactName(job.contactId)} · Created ${formatDate(job.createdAt)}`}
        actions={
          <div className="flex items-center gap-2">
            <Link
              href="/jobs"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-sm text-slate-600 rounded-lg hover:bg-slate-100"
            >
              <ArrowLeft size={16} /> Back
            </Link>
            {job.status !== 'Completed' && (
              <button
                type="button"
                onClick={() => setCompleteOpen(true)}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-emerald-700 bg-emerald-50 rounded-lg hover:bg-emerald-100 ring-1 ring-emerald-200/60"
              >
                <CheckCircle2 size={16} /> Complete
              </button>
            )}
            <Link
              href={`/jobs/${job.id}/edit`}
              className="px-3 py-1.5 text-sm font-medium text-slate-700 bg-white rounded-lg hover:bg-slate-50 ring-1 ring-slate-200"
            >
              Edit
            </Link>
            <Link
              href={`/invoices/new?jobId=${job.id}`}
              className="px-3 py-1.5 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 shadow-sm shadow-primary-600/25"
            >
              Invoice
            </Link>
          </div>
        }
      />

      <main className="flex-1 p-4 sm:p-6 lg:p-8 w-full">
        <nav className="flex items-center gap-1.5 text-sm text-slate-500 mb-4">
          <Link href="/jobs" className="hover:text-primary-600 transition-colors">
            Jobs
          </Link>
          <ChevronRight size={14} className="opacity-40 shrink-0" />
          <span className="text-slate-700 truncate">{job.title}</span>
        </nav>

        <div className="mb-6 pb-6 border-b border-slate-200">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              <label className="sr-only" htmlFor="job-status">
                Status
              </label>
              <select
                id="job-status"
                value={job.status}
                onChange={(e) => handleStatusChange(e.target.value as JobStatus)}
                className="text-sm font-medium rounded-lg border border-slate-200 bg-white pl-3 pr-8 py-2 text-slate-800 shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-400 cursor-pointer"
              >
                {JOB_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-50 text-sm text-slate-600 ring-1 ring-slate-200/80">
                <Calendar size={15} className="text-slate-400 shrink-0" />
                {job.scheduledAt ? formatDateTime(job.scheduledAt) : 'Not scheduled'}
              </span>
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-50 text-sm text-slate-600 ring-1 ring-slate-200/80 hover:bg-slate-100 hover:text-primary-700 transition-colors max-w-full sm:max-w-xs"
              >
                <MapPin size={15} className="text-slate-400 shrink-0" />
                <span className="truncate">{job.address}</span>
              </a>
            </div>
            <p className="text-2xl font-bold text-slate-900 tabular-nums shrink-0">
              {formatMoney(job.total)}
            </p>
          </div>
          {checklistTotal > 0 && (
            <div className="mt-3 flex items-center gap-3 max-w-md">
              <CheckSquare size={15} className="text-slate-400 shrink-0" />
              <div className="flex-1 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full rounded-full bg-primary-500 transition-all"
                  style={{ width: `${checklistPct}%` }}
                />
              </div>
              <span className="text-xs text-slate-500 shrink-0">
                {checklistDone}/{checklistTotal} tasks
              </span>
            </div>
          )}
        </div>

        {job.status !== 'Completed' && (
          <div className="sm:hidden flex gap-2 mb-5">
            <button
              type="button"
              onClick={() => setCompleteOpen(true)}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-medium text-emerald-700 bg-emerald-50 rounded-lg ring-1 ring-emerald-200/60"
            >
              <CheckCircle2 size={16} /> Mark complete
            </button>
          </div>
        )}

        <div className="grid lg:grid-cols-3 gap-6 lg:gap-8">
          <div className="lg:col-span-2 space-y-5">
            {/* Pill tabs */}
            <div className="inline-flex w-full sm:w-auto p-1 rounded-xl bg-slate-100/80 ring-1 ring-slate-200/60 overflow-x-auto">
              {tabs.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTab(t)}
                  className={`flex-1 sm:flex-none px-4 py-2 text-sm font-medium rounded-lg whitespace-nowrap transition-all duration-200 ${
                    tab === t
                      ? 'bg-white text-slate-900 shadow-sm ring-1 ring-slate-200/80'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {t}
                  {t === 'Checklist' && checklistTotal > 0 && (
                    <span
                      className={`ml-1.5 text-[10px] px-1.5 py-0.5 rounded-md font-semibold ${
                        tab === t ? 'bg-primary-100 text-primary-700' : 'bg-slate-200/80 text-slate-600'
                      }`}
                    >
                      {checklistDone}/{checklistTotal}
                    </span>
                  )}
                  {t === 'Photos' && job.photos.length > 0 && (
                    <span
                      className={`ml-1.5 text-[10px] px-1.5 py-0.5 rounded-md font-semibold ${
                        tab === t ? 'bg-primary-100 text-primary-700' : 'bg-slate-200/80 text-slate-600'
                      }`}
                    >
                      {job.photos.length}
                    </span>
                  )}
                </button>
              ))}
            </div>

            {tab === 'Overview' && (
              <div className="space-y-5">
                <Panel title="Description" icon={Sparkles}>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {job.description || (
                      <span className="text-slate-400 italic">No description added yet.</span>
                    )}
                  </p>
                </Panel>

                <Panel title="Line items" icon={Receipt}>
                  <ul className="divide-y divide-slate-100">
                    {lineItems.map((li) => (
                      <li
                        key={li.id}
                        className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-slate-900">{li.description}</p>
                          <p className="text-xs text-slate-500 mt-0.5">Qty {li.quantity}</p>
                        </div>
                        <p className="text-sm font-semibold text-slate-900 tabular-nums shrink-0">
                          {formatMoney(li.quantity * li.unitPrice)}
                        </p>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-4 pt-4 border-t border-slate-100 flex justify-between items-center">
                    <span className="text-sm text-slate-500">Total</span>
                    <span className="text-xl font-bold text-slate-900 tabular-nums">
                      {formatMoney(job.total)}
                    </span>
                  </div>
                </Panel>

                {job.notes && (
                  <Panel title="Internal notes" icon={FileText}>
                    <p className="text-sm text-slate-600 leading-relaxed bg-amber-50/80 rounded-xl p-4 ring-1 ring-amber-100">
                      {job.notes}
                    </p>
                  </Panel>
                )}

                {linkedTasks.length > 0 && (
                  <Panel title="Related tasks" icon={CheckSquare}>
                    <ul className="space-y-2">
                      {linkedTasks.map((t) => (
                        <li
                          key={t.id}
                          className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 hover:bg-slate-100/80 transition-colors"
                        >
                          <Link href="/tasks" className="text-sm font-medium text-primary-600 hover:underline">
                            {t.title}
                          </Link>
                          <StatusBadge status={t.status} />
                        </li>
                      ))}
                    </ul>
                  </Panel>
                )}
              </div>
            )}

            {tab === 'Checklist' && (
              <Panel title="Checklist" icon={CheckSquare}>
                {checklistTotal === 0 ? (
                  <div className="text-center py-10">
                    <div className="mx-auto w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400 mb-3">
                      <CheckSquare size={22} />
                    </div>
                    <p className="text-sm text-slate-500">No checklist items for this job.</p>
                    <Link
                      href={`/jobs/${job.id}/edit`}
                      className="inline-block mt-3 text-sm font-medium text-primary-600 hover:underline"
                    >
                      Add items when editing
                    </Link>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-sm text-slate-500">
                        {checklistDone} of {checklistTotal} completed
                      </span>
                      <span className="text-sm font-semibold text-primary-600">{checklistPct}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 mb-5 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-primary-500 to-primary-600 transition-all duration-500"
                        style={{ width: `${checklistPct}%` }}
                      />
                    </div>
                    <ul className="space-y-2">
                      {job.checklist.map((item) => (
                        <li key={item.id}>
                          <label
                            className={`flex items-center gap-3 p-3.5 rounded-xl cursor-pointer transition-all ${
                              item.done
                                ? 'bg-emerald-50/80 ring-1 ring-emerald-100'
                                : 'bg-slate-50 hover:bg-slate-100/80 ring-1 ring-transparent hover:ring-slate-200/60'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={item.done}
                              onChange={() => toggleChecklist(item.id)}
                              className="h-4 w-4 rounded-md border-slate-300 text-primary-600 focus:ring-primary-500"
                            />
                            <span
                              className={`text-sm flex-1 ${
                                item.done ? 'line-through text-slate-400' : 'text-slate-800 font-medium'
                              }`}
                            >
                              {item.label}
                            </span>
                          </label>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </Panel>
            )}

            {tab === 'Photos' && (
              <Panel title="Field photos" icon={MoreHorizontal}>
                <JobPhotoGallery jobId={job.id} initialPhotos={job.photos} />
              </Panel>
            )}

            {tab === 'Activity' && (
              <Panel title="Activity log" icon={Clock}>
                {activities.length === 0 ? (
                  <div className="text-center py-10">
                    <div className="mx-auto w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400 mb-3">
                      <Clock size={22} />
                    </div>
                    <p className="text-sm text-slate-500">No activity recorded yet.</p>
                  </div>
                ) : (
                  <ul className="space-y-0">
                    {activities.map((a, i) => (
                      <li key={a.id} className="relative flex gap-4 pb-6 last:pb-0">
                        {i < activities.length - 1 && (
                          <span className="absolute left-[11px] top-6 bottom-0 w-px bg-slate-200" />
                        )}
                        <span className="relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary-100 ring-4 ring-white">
                          <span className="h-2 w-2 rounded-full bg-primary-600" />
                        </span>
                        <div className="pt-0.5 min-w-0">
                          <p className="text-sm text-slate-800 leading-snug">{a.description}</p>
                          <p className="text-xs text-slate-400 mt-1">{formatRelative(a.occurredAt)}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </Panel>
            )}
          </div>

          <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
            {contact && (
              <section className="rounded-2xl bg-white shadow-sm ring-1 ring-slate-900/[0.06] overflow-hidden">
                <div className="h-16 bg-gradient-to-r from-primary-600 to-primary-700" />
                <div className="px-5 pb-5 -mt-8">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white shadow-md ring-4 ring-white text-lg font-bold text-primary-700">
                    {initials(contact.name)}
                  </div>
                  <Link
                    href={`/contacts/${contact.id}`}
                    className="mt-3 block text-lg font-semibold text-slate-900 hover:text-primary-600 transition-colors"
                  >
                    {contact.name}
                  </Link>
                  {contact.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {contact.tags.map((tag) => (
                        <span
                          key={tag}
                          className="text-[10px] font-medium uppercase tracking-wide px-2 py-0.5 rounded-md bg-slate-100 text-slate-600"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                  <div className="grid grid-cols-3 gap-2 mt-4">
                    <a
                      href={`tel:${contact.phone}`}
                      className="flex flex-col items-center gap-1.5 py-3 rounded-xl bg-slate-50 hover:bg-primary-50 hover:text-primary-700 text-slate-600 transition-colors text-xs font-medium"
                    >
                      <Phone size={18} />
                      Call
                    </a>
                    <Link
                      href={`/communications?contact=${contact.id}`}
                      className="flex flex-col items-center gap-1.5 py-3 rounded-xl bg-slate-50 hover:bg-primary-50 hover:text-primary-700 text-slate-600 transition-colors text-xs font-medium"
                    >
                      <MessageSquare size={18} />
                      Text
                    </Link>
                    <a
                      href={`mailto:${contact.email}`}
                      className="flex flex-col items-center gap-1.5 py-3 rounded-xl bg-slate-50 hover:bg-primary-50 hover:text-primary-700 text-slate-600 transition-colors text-xs font-medium"
                    >
                      <Mail size={18} />
                      Email
                    </a>
                  </div>
                  <dl className="mt-4 space-y-2.5 text-sm border-t border-slate-100 pt-4">
                    <div>
                      <dt className="text-xs text-slate-400 font-medium uppercase tracking-wide">Phone</dt>
                      <dd className="text-slate-800 mt-0.5">{contact.phone}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-400 font-medium uppercase tracking-wide">Email</dt>
                      <dd className="text-slate-800 mt-0.5 break-all">{contact.email}</dd>
                    </div>
                  </dl>
                </div>
              </section>
            )}

            <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-900/[0.06] space-y-4">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-400">Quick links</h3>

              <Link
                href={`/schedule?job=${job.id}`}
                className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors group"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-100 text-indigo-600">
                  <Calendar size={18} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-slate-900 group-hover:text-primary-600">
                    {job.scheduledAt ? 'View on calendar' : 'Schedule job'}
                  </p>
                  <p className="text-xs text-slate-500 truncate">
                    {job.scheduledAt ? formatDateTime(job.scheduledAt) : 'Pick a date & time'}
                  </p>
                </div>
                <ChevronRight size={16} className="text-slate-300" />
              </Link>

              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors group"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-rose-100 text-rose-600">
                  <MapPin size={18} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-slate-900">Directions</p>
                  <p className="text-xs text-slate-500 truncate">{job.address}</p>
                </div>
                <ExternalLink size={14} className="text-slate-300 shrink-0" />
              </a>

              <div className="pt-2 border-t border-slate-100 space-y-3">
                <div>
                  <p className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-1">Quote</p>
                  {quote ? (
                    <Link
                      href={`/quotes/${quote.id}`}
                      className="text-sm font-medium text-primary-600 hover:underline"
                    >
                      {quote.number} · {formatMoney(quote.total)}
                    </Link>
                  ) : (
                    <Link
                      href={`/quotes/new?jobId=${job.id}&contactId=${job.contactId}`}
                      className="text-sm font-medium text-primary-600 hover:underline"
                    >
                      + Create quote
                    </Link>
                  )}
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-1">Invoices</p>
                  {linkedInvoices.length === 0 ? (
                    <p className="text-sm text-slate-400">None yet</p>
                  ) : (
                    <ul className="space-y-1.5">
                      {linkedInvoices.map((inv) => (
                        <li key={inv.id} className="flex items-center gap-2">
                          <Link
                            href={`/invoices/${inv.id}`}
                            className="text-sm font-medium text-primary-600 hover:underline"
                          >
                            {inv.number}
                          </Link>
                          <StatusBadge status={inv.status} />
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </section>
          </aside>
        </div>
      </main>

      <Modal open={completeOpen} onClose={() => setCompleteOpen(false)} title="Complete this job?">
        <p className="text-sm text-slate-600 mb-5 leading-relaxed">
          <strong className="text-slate-900">{job.title}</strong> will move to Completed. You can send an
          invoice immediately after.
        </p>
        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={completeJob}
            className="w-full px-4 py-2.5 bg-emerald-600 text-white text-sm font-medium rounded-xl hover:bg-emerald-700"
          >
            Mark complete
          </button>
          <Link
            href={`/invoices/new?jobId=${job.id}`}
            onClick={() => setCompleteOpen(false)}
            className="w-full px-4 py-2.5 bg-primary-600 text-white text-sm font-medium rounded-xl text-center hover:bg-primary-700"
          >
            Complete & create invoice
          </Link>
          <button
            type="button"
            onClick={() => setCompleteOpen(false)}
            className="w-full px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-50 rounded-xl"
          >
            Cancel
          </button>
        </div>
      </Modal>
    </CrmLayout>
  );
}

