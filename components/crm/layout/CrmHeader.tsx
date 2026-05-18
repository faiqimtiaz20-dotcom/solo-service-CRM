'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Bell, LogOut, Search, Settings } from 'lucide-react';
import { getCurrentUser, logout } from '@/lib/auth';
import { useCrm } from '@/lib/crm/useCrm';
import { formatRelative } from '@/lib/crm/helpers';
import { useState, useRef, useEffect } from 'react';

interface CrmHeaderProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}

export default function CrmHeader({ title, subtitle, actions }: CrmHeaderProps) {
  const router = useRouter();
  const user = getCurrentUser();
  const { data, update } = useCrm();
  const [notifOpen, setNotifOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const unread = data.notifications.filter((n) => !n.read);
  const recent = data.notifications.slice(0, 5);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setNotifOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const markRead = (id: string) => {
    update((s) => ({
      ...s,
      notifications: s.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  };

  return (
    <header className="sticky top-0 z-20 bg-white border-b border-slate-200 px-4 sm:px-6 py-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="pl-10 lg:pl-0 min-h-0">
          {title ? <h1 className="text-xl font-bold text-slate-900">{title}</h1> : null}
          {subtitle ? <p className="text-sm text-slate-500 mt-0.5">{subtitle}</p> : null}
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {actions}
          <Link href="/search" className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50" aria-label="Search"><Search size={18} /></Link>
          <div className="relative" ref={ref}>
            <button type="button" onClick={() => setNotifOpen(!notifOpen)} className="relative p-2 rounded-lg border border-slate-200 hover:bg-slate-50" aria-label="Notifications">
              <Bell size={18} />
              {unread.length > 0 && (
                <span className="absolute -top-1 -right-1 h-4 min-w-[16px] px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">{unread.length}</span>
              )}
            </button>
            {notifOpen && (
              <div className="absolute right-0 mt-2 w-80 bg-white border border-slate-200 rounded-xl shadow-lg z-50 overflow-hidden">
                <div className="p-3 border-b font-semibold text-sm">Notifications</div>
                <ul className="max-h-64 overflow-y-auto">
                  {recent.map((n) => (
                    <li key={n.id} className={`p-3 border-b text-sm ${!n.read ? 'bg-primary-50/50' : ''}`}>
                      <p className="font-medium">{n.title}</p>
                      <p className="text-slate-600 text-xs mt-0.5">{n.message}</p>
                      <p className="text-slate-400 text-[10px] mt-1">{formatRelative(n.createdAt)}</p>
                      {!n.read && (
                        <button type="button" className="text-xs text-primary-600 mt-1" onClick={() => markRead(n.id)}>Mark read</button>
                      )}
                    </li>
                  ))}
                </ul>
                <Link href="/notifications" className="block p-3 text-center text-sm text-primary-600 border-t hover:bg-slate-50" onClick={() => setNotifOpen(false)}>View all</Link>
              </div>
            )}
          </div>
          <div className="hidden sm:flex items-center gap-2 pl-2 border-l">
            <Link href="/settings/account" className="p-2 rounded-lg hover:bg-slate-100" aria-label="Account"><Settings size={18} /></Link>
            <span className="text-sm text-slate-600">{user?.name ?? 'User'}</span>
            <button type="button" onClick={() => { logout(); router.push('/login'); }} className="p-2 rounded-lg hover:bg-slate-100" aria-label="Log out"><LogOut size={18} /></button>
          </div>
        </div>
      </div>
    </header>
  );
}


