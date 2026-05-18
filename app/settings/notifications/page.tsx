'use client';

import CrmLayout from '@/components/crm/layout/CrmLayout';
import CrmHeader from '@/components/crm/layout/CrmHeader';

export default function NotificationsSettingsPage() {
  return (
    <CrmLayout>
      <CrmHeader title="Settings" subtitle="Notifications" />
      <main className="p-6 max-w-xl">
        <ul className="bg-white border rounded-xl divide-y text-sm">
          {['Appointment reminders', 'Quote follow-ups', 'Overdue invoice alerts'].map((label) => (
            <li key={label} className="flex items-center justify-between p-4">
              <span>{label}</span>
              <input type="checkbox" defaultChecked className="rounded" />
            </li>
          ))}
        </ul>
      </main>
    </CrmLayout>
  );
}
