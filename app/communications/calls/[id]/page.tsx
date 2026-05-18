'use client';

import { useParams } from 'next/navigation';
import Link from 'next/link';
import CrmLayout from '@/components/crm/layout/CrmLayout';
import CrmHeader from '@/components/crm/layout/CrmHeader';
import { getCallLog, getContactName, formatDateTime } from '@/lib/crm/helpers';

export default function CallDetailPage() {
  const params = useParams();
  const call = getCallLog(params.id as string);

  if (!call) {
    return (
      <CrmLayout>
        <CrmHeader title="Communications" />
        <main className="p-6"><p className="text-slate-500">Call not found.</p></main>
      </CrmLayout>
    );
  }

  return (
    <CrmLayout>
      <CrmHeader title="Phone/call logs" subtitle={getContactName(call.contactId)} />
      <main className="flex-1 p-4 sm:p-6 max-w-2xl space-y-4">
        <section className="bg-white rounded-xl border border-slate-200 p-5">
          <p className="text-sm text-slate-500">{formatDateTime(call.occurredAt)} · {call.durationMinutes} min · {call.direction}</p>
          {call.handledByAi && (
            <span className="inline-block mt-2 text-xs bg-violet-100 text-violet-800 px-2 py-0.5 rounded-full">AI Receptionist</span>
          )}
          <h2 className="font-semibold text-slate-900 mt-4">Summary</h2>
          <p className="text-sm text-slate-700 mt-1">{call.summary}</p>
          {call.transcript && (
            <>
              <h2 className="font-semibold text-slate-900 mt-4">Transcript</h2>
              <pre className="text-xs text-slate-600 mt-1 whitespace-pre-wrap bg-slate-50 p-3 rounded-lg">{call.transcript}</pre>
            </>
          )}
        </section>
        <Link href="/jobs/new" className="inline-block px-4 py-2 bg-primary-600 text-white text-sm rounded-lg">Create Job from call</Link>
      </main>
    </CrmLayout>
  );
}
