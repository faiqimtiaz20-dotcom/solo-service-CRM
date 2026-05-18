'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Briefcase,
  CheckSquare,
  Calendar,
  MessageSquare,
  Users,
  FileText,
  Receipt,
  Bot,
  Settings,
  Menu,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { useCrm } from '@/lib/crm/useCrm';

const navConfig = [
  { href: '/dashboard', key: 'dashboard' as const, icon: LayoutDashboard },
  { href: '/jobs', key: 'jobs' as const, icon: Briefcase },
  { href: '/tasks', key: 'tasks' as const, icon: CheckSquare },
  { href: '/schedule', key: 'schedule' as const, icon: Calendar },
  { href: '/communications', key: 'communications' as const, icon: MessageSquare },
  { href: '/contacts', key: 'contacts' as const, icon: Users },
  { href: '/quotes', key: 'quotes' as const, icon: FileText },
  { href: '/invoices', key: 'invoices' as const, icon: Receipt },
  { href: '/ai-receptionist', key: 'aiReceptionist' as const, icon: Bot },
  { href: '/settings', key: 'settings' as const, icon: Settings },
];

export default function CrmSidebar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { data } = useCrm();

  return (
    <>
      <button type="button" className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-white rounded-lg shadow-md border" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Menu">
        {mobileOpen ? <X size={22} /> : <Menu size={22} />}
      </button>
      <aside className={`fixed top-0 left-0 h-full w-64 bg-slate-900 text-white z-40 transform transition-transform lg:translate-x-0 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="h-full flex flex-col">
          <div className="p-5 border-b border-slate-800">
            <p className="text-xs uppercase tracking-wider text-slate-400">Service CRM</p>
            <h1 className="text-lg font-bold mt-1 truncate">{data.business.name}</h1>
          </div>
          <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
            {navConfig.map((item) => {
              const Icon = item.icon;
              const label = data.navLabels[item.key];
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link key={item.href} href={item.href} onClick={() => setMobileOpen(false)} className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm ${active ? 'bg-primary-600 text-white' : 'text-slate-300 hover:bg-slate-800'}`}>
                  <Icon size={18} />
                  <span>{label}</span>
                </Link>
              );
            })}
          </nav>
          <div className="p-4 border-t border-slate-800 text-xs text-slate-400">
            <p>Remaining call minutes/credits</p>
            <p className="text-white font-semibold text-sm mt-0.5">{data.business.callCreditsRemaining} / {data.business.callCreditsTotal}</p>
          </div>
        </div>
      </aside>
      {mobileOpen && <div className="lg:hidden fixed inset-0 bg-black/50 z-30" onClick={() => setMobileOpen(false)} role="presentation" />}
    </>
  );
}
