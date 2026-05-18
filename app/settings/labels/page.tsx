'use client';

import { useState } from 'react';
import Link from 'next/link';
import CrmLayout from '@/components/crm/layout/CrmLayout';
import CrmHeader from '@/components/crm/layout/CrmHeader';
import { useCrm } from '@/lib/crm/useCrm';
import { useToast } from '@/components/crm/providers/ToastProvider';
import { updateCrmState } from '@/lib/crm/store';
import type { NavLabels } from '@/lib/crm/types';

const LABEL_FIELDS: { key: keyof NavLabels; label: string; default: string }[] = [
  { key: 'dashboard', label: 'Dashboard', default: 'Dashboard' },
  { key: 'jobs', label: 'Jobs', default: 'Jobs' },
  { key: 'tasks', label: 'Tasks', default: 'Tasks' },
  { key: 'schedule', label: 'Schedule', default: 'Schedule' },
  { key: 'communications', label: 'Communications', default: 'Communications' },
  { key: 'contacts', label: 'Contacts', default: 'Contacts' },
  { key: 'quotes', label: 'Quotes', default: 'Quotes' },
  { key: 'invoices', label: 'Invoices', default: 'Invoices' },
  { key: 'aiReceptionist', label: 'AI Receptionist', default: 'AI Receptionist' },
  { key: 'settings', label: 'Settings', default: 'Settings' },
];

export default function LabelsSettingsPage() {
  const { toast } = useToast();
  const { data } = useCrm();
  const [labels, setLabels] = useState<NavLabels>({ ...data.navLabels });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateCrmState((s) => ({ ...s, navLabels: { ...labels } }));
    toast('Navigation labels saved', 'success');
  };

  const resetDefaults = () => {
    const defaults: NavLabels = {
      dashboard: 'Dashboard',
      jobs: 'Jobs',
      tasks: 'Tasks',
      schedule: 'Schedule',
      communications: 'Communications',
      contacts: 'Contacts',
      quotes: 'Quotes',
      invoices: 'Invoices',
      aiReceptionist: 'AI Receptionist',
      settings: 'Settings',
    };
    setLabels(defaults);
  };

  const inputCls = 'mt-1 w-full border border-slate-200 rounded-lg px-3 py-2 text-sm';

  return (
    <CrmLayout>
      <CrmHeader title="Settings" subtitle="Navigation labels" />
      <main className="flex-1 p-4 sm:p-6 max-w-xl">
        <form className="bg-white rounded-xl border border-slate-200 p-6 space-y-4" onSubmit={handleSubmit}>
          <p className="text-sm text-slate-500">Rename sidebar and mobile nav items for your business.</p>
          {LABEL_FIELDS.map((f) => (
            <label key={f.key} className="block text-sm font-medium text-slate-700">
              {f.label}
              <input
                value={labels[f.key]}
                onChange={(e) => setLabels((prev) => ({ ...prev, [f.key]: e.target.value }))}
                className={inputCls}
                placeholder={f.default}
              />
            </label>
          ))}
          <p className="flex flex-wrap gap-2 pt-2">
            <button type="submit" className="px-4 py-2 bg-primary-600 text-white text-sm rounded-lg">Save labels</button>
            <button type="button" onClick={resetDefaults} className="px-4 py-2 border border-slate-200 text-sm rounded-lg">
              Reset to defaults
            </button>
            <Link href="/settings" className="px-4 py-2 border border-slate-200 text-sm rounded-lg">Cancel</Link>
          </p>
        </form>
      </main>
    </CrmLayout>
  );
}
