'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import CrmLayout from '@/components/crm/layout/CrmLayout';
import CrmHeader from '@/components/crm/layout/CrmHeader';
import { useCrm } from '@/lib/crm/useCrm';
import { useToast } from '@/components/crm/providers/ToastProvider';
import { uid, addActivity } from '@/lib/crm/store';
import type { Contact } from '@/lib/crm/types';

export default function NewContactPage() {
  const router = useRouter();
  const { update } = useCrm();
  const { toast } = useToast();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const contact: Contact = {
      id: uid('c'),
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      address: address.trim(),
      tags: [],
      notes: notes.trim(),
      lastActivityAt: new Date().toISOString(),
    };
    update((s) =>
      addActivity({ ...s, contacts: [contact, ...s.contacts] }, { description: `Contact created — ${contact.name}`, entityType: 'Contact', entityId: contact.id })
    );
    toast('Contact created');
    router.push(`/contacts/${contact.id}`);
  };

  return (
    <CrmLayout>
      <CrmHeader title="Contacts" subtitle="New Contact" />
      <main className="flex-1 p-4 sm:p-6 max-w-xl">
        <form className="bg-white rounded-xl border border-slate-200 p-6 space-y-4" onSubmit={handleSubmit}>
          <label className="block text-sm font-medium text-slate-700">Name<input required value={name} onChange={(e) => setName(e.target.value)} className="mt-1 w-full border border-slate-200 rounded-lg px-3 py-2 text-sm" /></label>
          <label className="block text-sm font-medium text-slate-700">Phone<input required value={phone} onChange={(e) => setPhone(e.target.value)} className="mt-1 w-full border border-slate-200 rounded-lg px-3 py-2 text-sm" /></label>
          <label className="block text-sm font-medium text-slate-700">Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 w-full border border-slate-200 rounded-lg px-3 py-2 text-sm" /></label>
          <label className="block text-sm font-medium text-slate-700">Address<input value={address} onChange={(e) => setAddress(e.target.value)} className="mt-1 w-full border border-slate-200 rounded-lg px-3 py-2 text-sm" /></label>
          <label className="block text-sm font-medium text-slate-700">Notes<textarea value={notes} onChange={(e) => setNotes(e.target.value)} className="mt-1 w-full border border-slate-200 rounded-lg px-3 py-2 text-sm" rows={3} /></label>
          <p className="flex gap-2 pt-2">
            <button type="submit" className="px-4 py-2 bg-primary-600 text-white text-sm rounded-lg">Save</button>
            <Link href="/contacts" className="px-4 py-2 border border-slate-200 text-sm rounded-lg">Cancel</Link>
          </p>
        </form>
      </main>
    </CrmLayout>
  );
}
