'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import CrmLayout from '@/components/crm/layout/CrmLayout';
import CrmHeader from '@/components/crm/layout/CrmHeader';
import { useCrm } from '@/lib/crm/useCrm';
import { useToast } from '@/components/crm/providers/ToastProvider';
import { updateCrmState } from '@/lib/crm/store';

export default function EditServicePage() {
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const { data } = useCrm();
  const existing = data.services.find((s) => s.id === params.id);

  const [name, setName] = useState(existing?.name ?? '');
  const [description, setDescription] = useState(existing?.description ?? '');
  const [price, setPrice] = useState(String(existing?.price ?? ''));
  const [durationMinutes, setDurationMinutes] = useState(String(existing?.durationMinutes ?? 60));
  const [active, setActive] = useState(existing?.active ?? true);

  if (!existing) {
    return (
      <CrmLayout>
        <CrmHeader title="Settings" />
        <main className="p-6"><p className="text-slate-500">Service not found.</p></main>
      </CrmLayout>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateCrmState((s) => ({
      ...s,
      services: s.services.map((sv) =>
        sv.id === existing.id
          ? {
              ...sv,
              name: name.trim(),
              description: description.trim(),
              price: Number(price) || 0,
              durationMinutes: Number(durationMinutes) || 60,
              active,
            }
          : sv
      ),
    }));
    toast('Service updated', 'success');
    router.push('/settings/services');
  };

  const inputCls = 'mt-1 w-full border border-slate-200 rounded-lg px-3 py-2 text-sm';

  return (
    <CrmLayout>
      <CrmHeader title="Settings" subtitle={`Edit: ${existing.name}`} />
      <main className="flex-1 p-4 sm:p-6 max-w-xl">
        <form className="bg-white rounded-xl border border-slate-200 p-6 space-y-4" onSubmit={handleSubmit}>
          <label className="block text-sm font-medium text-slate-700">
            Name
            <input value={name} onChange={(e) => setName(e.target.value)} className={inputCls} required />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Description
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} className={inputCls} rows={2} />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Price
            <input type="number" min={0} step={0.01} value={price} onChange={(e) => setPrice(e.target.value)} className={inputCls} required />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Duration (minutes)
            <input type="number" min={15} value={durationMinutes} onChange={(e) => setDurationMinutes(e.target.value)} className={inputCls} />
          </label>
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} />
            Active in catalog
          </label>
          <p className="flex gap-2 pt-2">
            <button type="submit" className="px-4 py-2 bg-primary-600 text-white text-sm rounded-lg">Save</button>
            <Link href="/settings/services" className="px-4 py-2 border border-slate-200 text-sm rounded-lg">Cancel</Link>
          </p>
        </form>
      </main>
    </CrmLayout>
  );
}
