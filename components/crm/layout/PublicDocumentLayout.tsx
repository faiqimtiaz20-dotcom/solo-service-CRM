'use client';

import { useCrm } from '@/lib/crm/useCrm';

export default function PublicDocumentLayout({
  children,
  documentTitle,
}: {
  children: React.ReactNode;
  documentTitle: string;
}) {
  const { data } = useCrm();
  const business = data.business;

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-3xl mx-auto px-4 py-6 sm:px-6">
          <p className="text-xs uppercase tracking-wider text-slate-500">{business.name}</p>
          <h1 className="text-xl font-bold text-slate-900 mt-1">{documentTitle}</h1>
          <p className="text-sm text-slate-500 mt-1">
            {business.phone} · {business.email}
          </p>
        </div>
      </header>
      <main className="max-w-3xl mx-auto px-4 py-8 sm:px-6">{children}</main>
      <footer className="max-w-3xl mx-auto px-4 pb-10 sm:px-6">
        <p className="text-xs text-slate-400 text-center">{business.documentFooter}</p>
      </footer>
    </div>
  );
}
