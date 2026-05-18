'use client';

import { useState } from 'react';
import Link from 'next/link';
import CrmLayout from '@/components/crm/layout/CrmLayout';
import CrmHeader from '@/components/crm/layout/CrmHeader';
import { useCrm } from '@/lib/crm/useCrm';
import { useToast } from '@/components/crm/providers/ToastProvider';
import { getCrmState, setCrmState } from '@/lib/crm/store';
import type { CrmState } from '@/lib/crm/types';

export default function DataSettingsPage() {
  const { toast } = useToast();
  const { data } = useCrm();
  const [importText, setImportText] = useState('');

  const handleExport = () => {
    const json = JSON.stringify(getCrmState(), null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `solo-crm-export-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast('Data exported', 'success');
  };

  const handleImport = () => {
    try {
      const parsed = JSON.parse(importText) as CrmState;
      if (!parsed.contacts || !parsed.jobs || !parsed.business) {
        throw new Error('Invalid CRM data shape');
      }
      setCrmState(parsed);
      toast('Data imported successfully', 'success');
      setImportText('');
    } catch {
      toast('Invalid JSON — import failed', 'error');
    }
  };

  return (
    <CrmLayout>
      <CrmHeader title="Settings" subtitle="Data export & import" />
      <main className="flex-1 p-4 sm:p-6 max-w-xl space-y-6">
        <section className="bg-white rounded-xl border border-slate-200 p-6">
          <h2 className="font-semibold text-slate-900">Export</h2>
          <p className="text-sm text-slate-500 mt-1">
            Download all CRM data ({data.contacts.length} contacts, {data.jobs.length} jobs) as JSON.
          </p>
          <button type="button" onClick={handleExport} className="mt-4 px-4 py-2 bg-primary-600 text-white text-sm rounded-lg">
            Export JSON
          </button>
        </section>

        <section className="bg-white rounded-xl border border-slate-200 p-6">
          <h2 className="font-semibold text-slate-900">Import (mock)</h2>
          <p className="text-sm text-slate-500 mt-1">Paste exported JSON to replace current local data.</p>
          <textarea
            value={importText}
            onChange={(e) => setImportText(e.target.value)}
            className="mt-3 w-full border border-slate-200 rounded-lg px-3 py-2 text-sm font-mono"
            rows={8}
            placeholder='{"contacts":[...],"jobs":[...],...}'
          />
          <button
            type="button"
            onClick={handleImport}
            disabled={!importText.trim()}
            className="mt-3 px-4 py-2 border border-slate-200 text-sm rounded-lg disabled:opacity-50"
          >
            Import JSON
          </button>
        </section>

        <p>
          <Link href="/settings" className="text-sm text-primary-600 hover:underline">← Back to settings</Link>
        </p>
      </main>
    </CrmLayout>
  );
}
