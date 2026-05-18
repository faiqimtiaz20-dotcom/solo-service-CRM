'use client';

import Link from 'next/link';
import CrmLayout from '@/components/crm/layout/CrmLayout';
import CrmHeader from '@/components/crm/layout/CrmHeader';
import { useCrm } from '@/lib/crm/useCrm';
import { formatMoney } from '@/lib/crm/helpers';

export default function ServicesSettingsPage() {
  const { data } = useCrm();

  return (
    <CrmLayout>
      <CrmHeader
        title="Settings"
        subtitle="Services catalog"
        actions={
          <Link href="/settings/services/new" className="px-3 py-1.5 text-sm bg-primary-600 text-white rounded-lg">
            Add service
          </Link>
        }
      />
      <main className="flex-1 p-4 sm:p-6 max-w-2xl">
        <ul className="space-y-2">
          {data.services.length === 0 ? (
            <li className="text-sm text-slate-500 bg-white border rounded-xl p-6">No services yet.</li>
          ) : (
            data.services.map((s) => (
              <li key={s.id} className="bg-white rounded-xl border border-slate-200 p-4 flex items-center justify-between gap-4">
                <div>
                  <p className="font-medium text-slate-900">{s.name}</p>
                  <p className="text-sm text-slate-500">{s.description || 'No description'} · {s.durationMinutes} min</p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-sm font-medium">{formatMoney(s.price)}</span>
                  {!s.active && <span className="text-xs text-amber-600">Inactive</span>}
                  <Link href={`/settings/services/${s.id}/edit`} className="text-sm text-primary-600 hover:underline">
                    Edit
                  </Link>
                </div>
              </li>
            ))
          )}
        </ul>
        <p className="mt-4">
          <Link href="/settings" className="text-sm text-primary-600 hover:underline">← Back to settings</Link>
        </p>
      </main>
    </CrmLayout>
  );
}
