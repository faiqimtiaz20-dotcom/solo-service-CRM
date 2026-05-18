'use client';

import AuthGuard from '@/components/crm/AuthGuard';
import CrmSidebar from '@/components/crm/layout/CrmSidebar';
import MobileBottomNav from '@/components/crm/layout/MobileBottomNav';
import { ToastProvider } from '@/components/crm/providers/ToastProvider';

export default function CrmLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard>
      <ToastProvider>
        <div className="min-h-screen bg-slate-50">
          <CrmSidebar />
          <div className="lg:pl-64 min-h-screen flex flex-col pb-20 lg:pb-0">
            {children}
          </div>
          <MobileBottomNav />
        </div>
      </ToastProvider>
    </AuthGuard>
  );
}
