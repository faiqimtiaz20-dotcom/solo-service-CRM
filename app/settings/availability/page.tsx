'use client';

import { useState } from 'react';
import Link from 'next/link';
import CrmLayout from '@/components/crm/layout/CrmLayout';
import CrmHeader from '@/components/crm/layout/CrmHeader';
import { useCrm } from '@/lib/crm/useCrm';
import { useToast } from '@/components/crm/providers/ToastProvider';
import { updateCrmState } from '@/lib/crm/store';
import type { AvailabilitySettings } from '@/lib/crm/types';

const DAYS = [
  { key: 'monday' as const, label: 'Monday' },
  { key: 'tuesday' as const, label: 'Tuesday' },
  { key: 'wednesday' as const, label: 'Wednesday' },
  { key: 'thursday' as const, label: 'Thursday' },
  { key: 'friday' as const, label: 'Friday' },
  { key: 'saturday' as const, label: 'Saturday' },
  { key: 'sunday' as const, label: 'Sunday' },
];

export default function AvailabilitySettingsPage() {
  const { toast } = useToast();
  const { data } = useCrm();
  const [availability, setAvailability] = useState<AvailabilitySettings>({ ...data.availability });

  const updateDay = (
    day: keyof Omit<AvailabilitySettings, 'slotDurationMinutes' | 'bufferMinutes'>,
    patch: Partial<AvailabilitySettings['monday']>
  ) => {
    setAvailability((prev) => ({
      ...prev,
      [day]: { ...prev[day], ...patch },
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateCrmState((s) => ({ ...s, availability: { ...availability } }));
    toast('Availability saved', 'success');
  };

  const inputCls = 'border border-slate-200 rounded-lg px-2 py-1.5 text-sm';

  return (
    <CrmLayout>
      <CrmHeader title="Settings" subtitle="Availability" />
      <main className="flex-1 p-4 sm:p-6 max-w-xl">
        <form className="bg-white rounded-xl border border-slate-200 p-6 space-y-4" onSubmit={handleSubmit}>
          <p className="text-sm text-slate-500">Working hours for Schedule and AI Receptionist booking.</p>
          <ul className="space-y-3">
            {DAYS.map(({ key, label }) => (
              <li key={key} className="flex flex-wrap items-center gap-3 text-sm border-b border-slate-50 pb-3">
                <label className="flex items-center gap-2 w-28">
                  <input
                    type="checkbox"
                    checked={availability[key].enabled}
                    onChange={(e) => updateDay(key, { enabled: e.target.checked })}
                  />
                  <span className="font-medium">{label}</span>
                </label>
                <input
                  type="time"
                  value={availability[key].start}
                  onChange={(e) => updateDay(key, { start: e.target.value })}
                  disabled={!availability[key].enabled}
                  className={inputCls}
                />
                <span className="text-slate-400">to</span>
                <input
                  type="time"
                  value={availability[key].end}
                  onChange={(e) => updateDay(key, { end: e.target.value })}
                  disabled={!availability[key].enabled}
                  className={inputCls}
                />
              </li>
            ))}
          </ul>
          <div className="grid sm:grid-cols-2 gap-4 pt-2">
            <label className="block text-sm font-medium text-slate-700">
              Slot duration (minutes)
              <input
                type="number"
                min={15}
                step={15}
                value={availability.slotDurationMinutes}
                onChange={(e) =>
                  setAvailability((prev) => ({ ...prev, slotDurationMinutes: Number(e.target.value) }))
                }
                className="mt-1 w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
              />
            </label>
            <label className="block text-sm font-medium text-slate-700">
              Buffer between slots (minutes)
              <input
                type="number"
                min={0}
                value={availability.bufferMinutes}
                onChange={(e) => setAvailability((prev) => ({ ...prev, bufferMinutes: Number(e.target.value) }))}
                className="mt-1 w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
              />
            </label>
          </div>
          <p className="flex gap-2 pt-2">
            <button type="submit" className="px-4 py-2 bg-primary-600 text-white text-sm rounded-lg">Save</button>
            <Link href="/settings" className="px-4 py-2 border border-slate-200 text-sm rounded-lg">Cancel</Link>
          </p>
        </form>
      </main>
    </CrmLayout>
  );
}
