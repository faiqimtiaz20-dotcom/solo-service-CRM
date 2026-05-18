'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import CrmLayout from '@/components/crm/layout/CrmLayout';
import CrmHeader from '@/components/crm/layout/CrmHeader';
import { useToast } from '@/components/crm/providers/ToastProvider';
import { updateCrmState, uid } from '@/lib/crm/store';
import type { ServiceItem } from '@/lib/crm/types';

export default function NewServicePage() {
  const router = useRouter();
  const { toast } = useToast();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [durationMinutes, setDurationMinutes] = useState('60');
  const [active, setActive] = useState(true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const id = uid('s');
    const service: ServiceItem = {
      id,
      name: name.trim(),
      description: description.trim(),
      price: Number(price) || 0,
      durationMinutes: Number(durationMinutes) || 60,
      active,
    };
    updateCrmState((s) => ({ ...s, services: [service, ...s.services] }));
    toast('Service added', 'success');
    router.push('/settings/services');
  };

  const inputCls = 'mt-1 w-full border border-slate-200 rounded-lg px-3 py-2 text-sm';

  return (
    <CrmLayout>
      <CrmHeader title="Settings" subtitle="New service" />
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
