'use client';

import { useState } from 'react';
import Link from 'next/link';
import CrmLayout from '@/components/crm/layout/CrmLayout';
import CrmHeader from '@/components/crm/layout/CrmHeader';
import StatusBadge from '@/components/crm/ui/StatusBadge';
import Modal from '@/components/crm/ui/Modal';
import { useCrm } from '@/lib/crm/useCrm';
import { useToast } from '@/components/crm/providers/ToastProvider';
import type { CommType } from '@/lib/crm/types';
import { formatRelative, getContactName } from '@/lib/crm/helpers';
import { uid, addActivity } from '@/lib/crm/store';
import { Phone, Mail, MessageSquare, Plus } from 'lucide-react';

const TABS: { id: 'All' | CommType; label: string }[] = [
  { id: 'All', label: 'All' },
  { id: 'SMS', label: 'SMS' },
  { id: 'Email', label: 'Email' },
  { id: 'Phone', label: 'Phone' },
];

export default function CommunicationsPage() {
  const { data, update } = useCrm();
  const { toast } = useToast();
  const [tab, setTab] = useState<'All' | CommType>('All');
  const [logOpen, setLogOpen] = useState(false);
  const [logContact, setLogContact] = useState(data.contacts[0]?.id ?? '');
  const [logNotes, setLogNotes] = useState('');
  const [logDuration, setLogDuration] = useState(5);

  const comms = data.communications.filter((c) => tab === 'All' || c.type === tab);
  const calls = tab === 'All' || tab === 'Phone' ? data.callLogs : [];

  const saveCall = () => {
    const call = {
      id: uid('call'),
      contactId: logContact,
      direction: 'Outbound' as const,
      durationMinutes: logDuration,
      summary: logNotes,
      occurredAt: new Date().toISOString(),
      handledByAi: false,
    };
    update((s) =>
      addActivity(
        { ...s, callLogs: [call, ...s.callLogs] },
        { description: 'Manual call logged', entityType: 'Call', entityId: call.id }
      )
    );
    setLogOpen(false);
    setLogNotes('');
    toast('Call logged');
  };

  return (
    <CrmLayout>
      <CrmHeader
        title="Communications"
        subtitle="SMS, Email, and Phone/call logs"
        actions={
          <button type="button" onClick={() => setLogOpen(true)} className="px-3 py-1.5 text-sm bg-primary-600 text-white rounded-lg flex items-center gap-1">
            <Plus size={16} /> Log call
          </button>
        }
      />
      <main className="flex-1 p-4 sm:p-6">
        <nav className="flex flex-wrap gap-2 mb-6">
          {TABS.map((t) => (
            <button key={t.id} type="button" onClick={() => setTab(t.id)} className={`px-4 py-2 text-sm rounded-lg font-medium ${tab === t.id ? 'bg-primary-600 text-white' : 'bg-white border'}`}>
              {t.label}
            </button>
          ))}
        </nav>
        {(tab === 'Phone' || tab === 'All') && (
          <section className="mb-8">
            <h2 className="text-sm font-semibold mb-3 flex items-center gap-2"><Phone size={16} /> Phone/call logs</h2>
            <ul className="bg-white rounded-xl border divide-y">
              {calls.map((call) => (
                <li key={call.id}>
                  <Link href={`/communications/calls/${call.id}`} className="block p-4 hover:bg-slate-50">
                    <p className="font-medium text-sm">{getContactName(call.contactId)}</p>
                    <p className="text-sm text-slate-600 mt-1">{call.summary}</p>
                    <p className="text-xs text-slate-400 mt-1">{call.durationMinutes} min · {formatRelative(call.occurredAt)}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
        <section>
          <h2 className="text-sm font-semibold mb-3 flex items-center gap-2">
            {tab === 'SMS' && <MessageSquare size={16} />}
            {tab === 'Email' && <Mail size={16} />}
            {tab === 'All' ? 'All communications' : tab}
          </h2>
          <ul className="bg-white rounded-xl border divide-y">
            {comms.map((c) => (
              <li key={c.id} className="p-4">
                <div className="flex justify-between"><p className="font-medium text-sm">{getContactName(c.contactId)}</p><StatusBadge status={c.type} /></div>
                <p className="text-sm text-slate-600 mt-1">{c.body}</p>
              </li>
            ))}
          </ul>
        </section>
      </main>
      <Modal open={logOpen} onClose={() => setLogOpen(false)} title="Log call">
        <label className="block text-sm font-medium">Contact
          <select value={logContact} onChange={(e) => setLogContact(e.target.value)} className="mt-1 w-full border rounded-lg px-3 py-2 text-sm">
            {data.contacts.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </label>
        <label className="block text-sm font-medium mt-3">Duration (min)<input type="number" value={logDuration} onChange={(e) => setLogDuration(Number(e.target.value))} className="mt-1 w-full border rounded-lg px-3 py-2 text-sm" /></label>
        <label className="block text-sm font-medium mt-3">Notes<textarea value={logNotes} onChange={(e) => setLogNotes(e.target.value)} className="mt-1 w-full border rounded-lg px-3 py-2 text-sm" rows={3} /></label>
        <button type="button" onClick={saveCall} className="mt-4 w-full py-2 bg-primary-600 text-white rounded-lg text-sm">Save call log</button>
      </Modal>
    </CrmLayout>
  );
}
