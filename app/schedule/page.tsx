'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import CrmLayout from '@/components/crm/layout/CrmLayout';
import CrmHeader from '@/components/crm/layout/CrmHeader';
import ScheduleCalendar from '@/components/crm/schedule/ScheduleCalendar';
import Modal from '@/components/crm/ui/Modal';
import { useCrm } from '@/lib/crm/useCrm';
import Link from 'next/link';

export default function SchedulePage() {
  const { data } = useCrm();
  const router = useRouter();
  const [slotDate, setSlotDate] = useState<Date | null>(null);

  return (
    <CrmLayout>
      <CrmHeader title="Schedule" subtitle="Jobs and tasks on the calendar" />
      <main className="flex-1 p-4 sm:p-6 w-full">
        <ScheduleCalendar
          jobs={data.jobs}
          tasks={data.tasks}
          onSlotClick={(d) => setSlotDate(d)}
        />
        <Modal open={!!slotDate} onClose={() => setSlotDate(null)} title="Schedule something">
          <p className="text-sm text-slate-600 mb-4">
            {slotDate?.toLocaleString('en-US', {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
              hour: 'numeric',
              minute: '2-digit',
            })}
          </p>
          <div className="flex flex-col gap-2">
            <button type="button" className="w-full py-2 bg-primary-600 text-white rounded-lg text-sm" onClick={() => router.push(`/jobs/new?date=${slotDate?.toISOString()}`)}>
              New Job
            </button>
            <button type="button" className="w-full py-2 border rounded-lg text-sm" onClick={() => router.push(`/tasks/new?date=${slotDate?.toISOString().slice(0, 10)}`)}>
              New Task
            </button>
            <Link href="/jobs" className="text-center text-sm text-primary-600 pt-2">View all jobs</Link>
          </div>
        </Modal>
      </main>
    </CrmLayout>
  );
}
