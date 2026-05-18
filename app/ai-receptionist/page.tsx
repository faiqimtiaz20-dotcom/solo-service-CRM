'use client';

import Link from 'next/link';
import CrmLayout from '@/components/crm/layout/CrmLayout';
import CrmHeader from '@/components/crm/layout/CrmHeader';
import { useCrm } from '@/lib/crm/useCrm';
import { formatRelative, getContactName } from '@/lib/crm/helpers';
import { Bot, Phone } from 'lucide-react';

export default function AiReceptionistPage() {
  const { data } = useCrm();
  const aiCalls = data.callLogs.filter((c) => c.handledByAi);

  return (
    <CrmLayout>
      <CrmHeader title="AI Receptionist" subtitle="Answer calls using minutes/credits" />
      <main className="flex-1 p-4 sm:p-6 space-y-6">
        <section className="grid sm:grid-cols-3 gap-4">
          <article className="bg-white rounded-xl border border-slate-200 p-5">
            <p className="text-sm text-slate-500">Remaining call minutes/credits</p>
            <p className="text-3xl font-bold text-slate-900 mt-1">{data.business.callCreditsRemaining}</p>
            <p className="text-xs text-slate-400">of {data.business.callCreditsTotal} total</p>
          </article>
          <article className="bg-white rounded-xl border border-slate-200 p-5">
            <p className="text-sm text-slate-500">Calls handled</p>
            <p className="text-3xl font-bold text-slate-900 mt-1">{aiCalls.length}</p>
          </article>
          <article className="bg-violet-50 rounded-xl border border-violet-200 p-5 flex flex-col justify-center">
            <Bot className="text-violet-600 mb-2" size={28} />
            <p className="text-sm text-violet-900 font-medium">AI answers calls, logs them, and can create jobs and book schedule slots (coming soon).</p>
          </article>
        </section>

        <section>
          <h2 className="font-semibold text-slate-900 mb-3 flex items-center gap-2"><Phone size={18} /> Recent AI calls</h2>
          <ul className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-100">
            {aiCalls.map((call) => (
              <li key={call.id}>
                <Link href={`/communications/calls/${call.id}`} className="block p-4 hover:bg-slate-50">
                  <p className="font-medium text-sm">{getContactName(call.contactId)}</p>
                  <p className="text-sm text-slate-600 mt-1 line-clamp-2">{call.summary}</p>
                  <p className="text-xs text-slate-400 mt-1">{call.durationMinutes} min · {formatRelative(call.occurredAt)}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </CrmLayout>
  );
}
