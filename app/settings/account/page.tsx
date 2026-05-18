'use client';

import { useState } from 'react';
import Link from 'next/link';
import CrmLayout from '@/components/crm/layout/CrmLayout';
import CrmHeader from '@/components/crm/layout/CrmHeader';
import { useCrm } from '@/lib/crm/useCrm';
import { useToast } from '@/components/crm/providers/ToastProvider';
import { updateCrmState } from '@/lib/crm/store';

export default function AccountSettingsPage() {
  const { toast } = useToast();
  const { data } = useCrm();
  const [name, setName] = useState(data.business.name);
  const [email, setEmail] = useState(data.business.email);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password && password !== confirmPassword) {
      toast('Passwords do not match', 'error');
      return;
    }
    if (password && password.length < 6) {
      toast('Password must be at least 6 characters', 'error');
      return;
    }
    updateCrmState((s) => ({
      ...s,
      business: { ...s.business, name: name.trim(), email: email.trim() },
    }));
    toast(password ? 'Account and password updated (mock)' : 'Account updated', 'success');
    setPassword('');
    setConfirmPassword('');
  };

  const inputCls = 'mt-1 w-full border border-slate-200 rounded-lg px-3 py-2 text-sm';

  return (
    <CrmLayout>
      <CrmHeader title="Settings" subtitle="Account" />
      <main className="flex-1 p-4 sm:p-6 max-w-xl">
        <form className="bg-white rounded-xl border border-slate-200 p-6 space-y-4" onSubmit={handleSubmit}>
          <label className="block text-sm font-medium text-slate-700">
            Display name
            <input value={name} onChange={(e) => setName(e.target.value)} className={inputCls} required />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Email
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} required />
          </label>
          <hr className="border-slate-100" />
          <p className="text-sm text-slate-500">Change password (optional)</p>
          <label className="block text-sm font-medium text-slate-700">
            New password
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className={inputCls} minLength={6} />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Confirm password
            <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className={inputCls} />
          </label>
          <p className="flex gap-2 pt-2">
            <button type="submit" className="px-4 py-2 bg-primary-600 text-white text-sm rounded-lg">Save account</button>
            <Link href="/settings" className="px-4 py-2 border border-slate-200 text-sm rounded-lg">Cancel</Link>
          </p>
        </form>
      </main>
    </CrmLayout>
  );
}
