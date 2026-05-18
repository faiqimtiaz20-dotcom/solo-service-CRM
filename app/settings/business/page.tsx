'use client';

import { useState } from 'react';
import CrmLayout from '@/components/crm/layout/CrmLayout';
import CrmHeader from '@/components/crm/layout/CrmHeader';
import { useCrm } from '@/lib/crm/useCrm';
import { useToast } from '@/components/crm/providers/ToastProvider';

export default function BusinessSettingsPage() {
  const { data, update } = useCrm();
  const { toast } = useToast();
  const [name, setName] = useState(data.business.name);
  const [phone, setPhone] = useState(data.business.phone);
  const [email, setEmail] = useState(data.business.email);
  const [address, setAddress] = useState(data.business.address ?? '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    update((s) => ({
      ...s,
      business: { ...s.business, name: name.trim(), phone: phone.trim(), email: email.trim(), address: address.trim() },
    }));
    toast('Business profile saved');
  };

  return (
    <CrmLayout>
      <CrmHeader title="Settings" subtitle="Business profile" />
      <main className="flex-1 p-4 sm:p-6 max-w-xl">
        <form className="bg-white rounded-xl border border-slate-200 p-6 space-y-4" onSubmit={handleSubmit}>
          <label className="block text-sm font-medium">Business name<input value={name} onChange={(e) => setName(e.target.value)} className="mt-1 w-full border rounded-lg px-3 py-2 text-sm" required /></label>
          <label className="block text-sm font-medium">Phone<input value={phone} onChange={(e) => setPhone(e.target.value)} className="mt-1 w-full border rounded-lg px-3 py-2 text-sm" /></label>
          <label className="block text-sm font-medium">Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 w-full border rounded-lg px-3 py-2 text-sm" /></label>
          <label className="block text-sm font-medium">Address<input value={address} onChange={(e) => setAddress(e.target.value)} className="mt-1 w-full border rounded-lg px-3 py-2 text-sm" /></label>
          <button type="submit" className="px-4 py-2 bg-primary-600 text-white text-sm rounded-lg">Save</button>
        </form>
      </main>
    </CrmLayout>
  );
}
