'use client';

import { useState } from 'react';
import Link from 'next/link';
import CrmLayout from '@/components/crm/layout/CrmLayout';
import CrmHeader from '@/components/crm/layout/CrmHeader';
import { useCrm } from '@/lib/crm/useCrm';
import { useToast } from '@/components/crm/providers/ToastProvider';
import { updateCrmState } from '@/lib/crm/store';
import type { DocumentDefaults } from '@/lib/crm/types';

export default function DocumentsSettingsPage() {
  const { toast } = useToast();
  const { data } = useCrm();
  const [defaults, setDefaults] = useState<DocumentDefaults>({ ...data.documentDefaults });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateCrmState((s) => ({ ...s, documentDefaults: { ...defaults } }));
    toast('Document defaults saved', 'success');
  };

  const inputCls = 'mt-1 w-full border border-slate-200 rounded-lg px-3 py-2 text-sm';

  return (
    <CrmLayout>
      <CrmHeader title="Settings" subtitle="Quote & invoice defaults" />
      <main className="flex-1 p-4 sm:p-6 max-w-xl">
        <form className="bg-white rounded-xl border border-slate-200 p-6 space-y-4" onSubmit={handleSubmit}>
          <label className="block text-sm font-medium text-slate-700">
            Quote number prefix
            <input value={defaults.quotePrefix} onChange={(e) => setDefaults((d) => ({ ...d, quotePrefix: e.target.value }))} className={inputCls} />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Invoice number prefix
            <input value={defaults.invoicePrefix} onChange={(e) => setDefaults((d) => ({ ...d, invoicePrefix: e.target.value }))} className={inputCls} />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Default tax rate (%)
            <input
              type="number"
              min={0}
              max={100}
              step={0.1}
              value={defaults.defaultTaxRate}
              onChange={(e) => setDefaults((d) => ({ ...d, defaultTaxRate: Number(e.target.value) }))}
              className={inputCls}
            />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Default due days (invoices)
            <input
              type="number"
              min={1}
              value={defaults.defaultDueDays}
              onChange={(e) => setDefaults((d) => ({ ...d, defaultDueDays: Number(e.target.value) }))}
              className={inputCls}
            />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Default terms
            <textarea
              value={defaults.defaultTerms}
              onChange={(e) => setDefaults((d) => ({ ...d, defaultTerms: e.target.value }))}
              className={inputCls}
              rows={4}
            />
          </label>
          <p className="flex gap-2 pt-2">
            <button type="submit" className="px-4 py-2 bg-primary-600 text-white text-sm rounded-lg">Save</button>
            <Link href="/settings" className="px-4 py-2 border border-slate-200 text-sm rounded-lg">Cancel</Link>
          </p>
        </form>
      </main>
    </CrmLayout>
  );
}
