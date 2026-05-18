'use client';

import { useState } from 'react';
import Link from 'next/link';
import CrmLayout from '@/components/crm/layout/CrmLayout';
import CrmHeader from '@/components/crm/layout/CrmHeader';
import { useCrm } from '@/lib/crm/useCrm';
import { useToast } from '@/components/crm/providers/ToastProvider';
import { updateCrmState } from '@/lib/crm/store';

export default function BrandingSettingsPage() {
  const { toast } = useToast();
  const { data } = useCrm();
  const [logoUrl, setLogoUrl] = useState(data.business.logoUrl ?? '');
  const [accentColor, setAccentColor] = useState(data.business.accentColor);
  const [documentFooter, setDocumentFooter] = useState(data.business.documentFooter ?? '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateCrmState((s) => ({
      ...s,
      business: {
        ...s.business,
        logoUrl: logoUrl.trim() || undefined,
        accentColor,
        documentFooter: documentFooter.trim() || undefined,
      },
    }));
    toast('Branding saved', 'success');
  };

  const inputCls = 'mt-1 w-full border border-slate-200 rounded-lg px-3 py-2 text-sm';

  return (
    <CrmLayout>
      <CrmHeader title="Settings" subtitle="Branding" />
      <main className="flex-1 p-4 sm:p-6 max-w-xl">
        <form className="bg-white rounded-xl border border-slate-200 p-6 space-y-4" onSubmit={handleSubmit}>
          <label className="block text-sm font-medium text-slate-700">
            Logo URL
            <input value={logoUrl} onChange={(e) => setLogoUrl(e.target.value)} className={inputCls} placeholder="https://..." />
          </label>
          {logoUrl && (
            <img src={logoUrl} alt="Logo preview" className="h-12 object-contain" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
          )}
          <label className="block text-sm font-medium text-slate-700">
            Accent color
            <div className="flex gap-2 mt-1">
              <input type="color" value={accentColor} onChange={(e) => setAccentColor(e.target.value)} className="h-10 w-14 rounded border border-slate-200" />
              <input value={accentColor} onChange={(e) => setAccentColor(e.target.value)} className="flex-1 border border-slate-200 rounded-lg px-3 py-2 text-sm" />
            </div>
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Document footer
            <textarea value={documentFooter} onChange={(e) => setDocumentFooter(e.target.value)} className={inputCls} rows={3} placeholder="Thank you for your business..." />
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
