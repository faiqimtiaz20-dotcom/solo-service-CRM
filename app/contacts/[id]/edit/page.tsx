'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import CrmLayout from '@/components/crm/layout/CrmLayout';
import CrmHeader from '@/components/crm/layout/CrmHeader';
import { useCrm } from '@/lib/crm/useCrm';
import { useToast } from '@/components/crm/providers/ToastProvider';
import { updateCrmState, addActivity } from '@/lib/crm/store';

export default function EditContactPage() {
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const { data } = useCrm();
  const existing = data.contacts.find((c) => c.id === params.id);

  const [name, setName] = useState(existing?.name ?? '');
  const [email, setEmail] = useState(existing?.email ?? '');
  const [phone, setPhone] = useState(existing?.phone ?? '');
  const [address, setAddress] = useState(existing?.address ?? '');
  const [tags, setTags] = useState(existing?.tags.join(', ') ?? '');
  const [notes, setNotes] = useState(existing?.notes ?? '');

  if (!existing) {
    return (
      <CrmLayout>
        <CrmHeader title="Contacts" />
        <main className="p-6"><p className="text-slate-500">Contact not found.</p></main>
      </CrmLayout>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const tagList = tags.split(',').map((t) => t.trim()).filter(Boolean);
    updateCrmState((s) =>
      addActivity(
        {
          ...s,
          contacts: s.contacts.map((c) =>
            c.id === existing.id
              ? {
                  ...c,
                  name: name.trim(),
                  email: email.trim(),
                  phone: phone.trim(),
                  address: address.trim(),
                  tags: tagList,
                  notes: notes.trim(),
                  lastActivityAt: new Date().toISOString(),
                }
              : c
          ),
        },
        { description: `Contact updated: ${name.trim()}`, entityType: 'Contact', entityId: existing.id }
      )
    );
    toast('Contact saved', 'success');
    router.push(`/contacts/${existing.id}`);
  };

  const inputCls = 'mt-1 w-full border border-slate-200 rounded-lg px-3 py-2 text-sm';

  return (
    <CrmLayout>
      <CrmHeader title="Contacts" subtitle={`Edit: ${existing.name}`} />
      <main className="flex-1 p-4 sm:p-6 max-w-xl">
        <form className="bg-white rounded-xl border border-slate-200 p-6 space-y-4" onSubmit={handleSubmit}>
          <label className="block text-sm font-medium text-slate-700">
            Name
            <input value={name} onChange={(e) => setName(e.target.value)} className={inputCls} required />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Phone
            <input value={phone} onChange={(e) => setPhone(e.target.value)} className={inputCls} />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Email
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Address
            <input value={address} onChange={(e) => setAddress(e.target.value)} className={inputCls} />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Tags (comma-separated)
            <input value={tags} onChange={(e) => setTags(e.target.value)} className={inputCls} placeholder="Residential, Recurring" />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Notes
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} className={inputCls} rows={3} />
          </label>
          <p className="flex gap-2 pt-2">
            <button type="submit" className="px-4 py-2 bg-primary-600 text-white text-sm rounded-lg">Save</button>
            <Link href={`/contacts/${existing.id}`} className="px-4 py-2 border border-slate-200 text-sm rounded-lg">Cancel</Link>
          </p>
        </form>
      </main>
    </CrmLayout>
  );
}
