'use client';

import CrmLayout from '@/components/crm/layout/CrmLayout';
import CrmHeader from '@/components/crm/layout/CrmHeader';
import { useCrm } from '@/lib/crm/useCrm';
import { formatRelative } from '@/lib/crm/helpers';

export default function NotificationsPage() {
  const { data, update } = useCrm();

  const markAllRead = () => {
    update((s) => ({
      ...s,
      notifications: s.notifications.map((n) => ({ ...n, read: true })),
    }));
  };

  return (
    <CrmLayout>
      <CrmHeader
        title="Notifications"
        actions={
          <button type="button" onClick={markAllRead} className="px-3 py-1.5 text-sm border rounded-lg bg-white">
            Mark all read
          </button>
        }
      />
      <main className="flex-1 p-4 sm:p-6 max-w-2xl">
        <ul className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-100">
          {data.notifications.map((n) => (
            <li key={n.id} className={`p-4 ${!n.read ? 'bg-primary-50/50' : ''}`}>
              <p className="font-medium text-sm text-slate-900">{n.title}</p>
              <p className="text-sm text-slate-600 mt-1">{n.message}</p>
              <p className="text-xs text-slate-400 mt-1">{formatRelative(n.createdAt)}</p>
            </li>
          ))}
        </ul>
      </main>
    </CrmLayout>
  );
}
