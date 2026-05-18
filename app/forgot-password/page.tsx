'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ToastProvider, useToast } from '@/components/crm/providers/ToastProvider';

function ForgotPasswordForm() {
  const router = useRouter();
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    toast('Reset link sent. Check your email.', 'success');
    setTimeout(() => router.push('/login'), 800);
    setLoading(false);
  };

  const Wrapper = 'div' as const;
  const wrapperProps = { className: 'min-h-screen bg-slate-100 flex items-center justify-center p-6' };

  return (
    <Wrapper {...wrapperProps}>
      <Wrapper className="w-full max-w-md bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900">Reset password</h1>
        <p className="text-sm text-slate-500 mt-1">Enter your email and we will send a reset link</p>
        <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
          <label className="block text-sm font-medium text-slate-700">
            Email
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
              required
            />
          </label>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 bg-primary-600 text-white font-medium rounded-lg hover:bg-primary-700 disabled:opacity-50"
          >
            {loading ? 'Sending...' : 'Send reset link'}
          </button>
        </form>
        <p className="mt-6 text-sm text-center text-slate-500">
          <Link href="/login" className="text-primary-600 font-medium hover:underline">Back to sign in</Link>
        </p>
      </Wrapper>
    </Wrapper>
  );
}

export default function ForgotPasswordPage() {
  return (
    <ToastProvider>
      <ForgotPasswordForm />
    </ToastProvider>
  );
}
