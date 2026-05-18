'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { getContactName } from '@/lib/crm/helpers';
import type { Job, Task } from '@/lib/crm/types';

type View = 'month' | 'week' | 'day';

const START_HOUR = 7;
const END_HOUR = 19;
const HOUR_HEIGHT = 52;
const DEFAULT_DURATION = 60;

interface CalendarEvent {
  id: string;
  type: 'Job' | 'Task';
  title: string;
  subtitle?: string;
  at: Date;
  durationMinutes: number;
  href: string;
  color: string;
}

function startOfWeek(d: Date) {
  const s = new Date(d);
  s.setHours(0, 0, 0, 0);
  s.setDate(s.getDate() - s.getDay());
  return s;
}

function addDays(d: Date, n: number) {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}

function sameDay(a: Date, b: Date) {
  return a.toDateString() === b.toDateString();
}

function setTime(base: Date, hour: number, minute = 0) {
  const d = new Date(base);
  d.setHours(hour, minute, 0, 0);
  return d;
}

function eventLayout(at: Date, durationMinutes: number) {
  const startMins = at.getHours() * 60 + at.getMinutes();
  const gridStart = START_HOUR * 60;
  const gridEnd = END_HOUR * 60;
  const top = ((startMins - gridStart) / 60) * HOUR_HEIGHT;
  const height = Math.max((durationMinutes / 60) * HOUR_HEIGHT, 28);
  const visible = startMins >= gridStart && startMins < gridEnd;
  return { top, height, visible };
}

function formatHour(h: number) {
  const period = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 || 12;
  return `${h12} ${period}`;
}

export default function ScheduleCalendar({
  jobs,
  tasks,
  onSlotClick,
}: {
  jobs: Job[];
  tasks: Task[];
  onSlotClick?: (date: Date) => void;
}) {
  const [view, setView] = useState<View>('month');
  const [cursor, setCursor] = useState(() => {
    const n = new Date();
    n.setHours(0, 0, 0, 0);
    return n;
  });

  const hours = useMemo(
    () => Array.from({ length: END_HOUR - START_HOUR }, (_, i) => START_HOUR + i),
    []
  );

  const events: CalendarEvent[] = useMemo(() => {
    const jobEv = jobs
      .filter((j) => j.scheduledAt)
      .map((j) => ({
        id: j.id,
        type: 'Job' as const,
        title: j.title,
        subtitle: getContactName(j.contactId),
        at: new Date(j.scheduledAt!),
        durationMinutes: DEFAULT_DURATION,
        href: `/jobs/${j.id}`,
        color: 'bg-blue-500 border-blue-600 text-white',
      }));
    const taskEv = tasks
      .filter((t) => t.dueDate)
      .map((t) => ({
        id: t.id,
        type: 'Task' as const,
        title: t.title,
        subtitle: undefined,
        at: new Date(`${t.dueDate}T09:00:00`),
        durationMinutes: 30,
        href: `/tasks/${t.id}`,
        color: 'bg-amber-400 border-amber-500 text-amber-950',
      }));
    return [...jobEv, ...taskEv];
  }, [jobs, tasks]);

  const weekStart = useMemo(() => startOfWeek(cursor), [cursor]);
  const weekDays = useMemo(
    () => Array.from({ length: 7 }, (_, i) => addDays(weekStart, i)),
    [weekStart]
  );

  const monthDays = useMemo(() => {
    const y = cursor.getFullYear();
    const m = cursor.getMonth();
    const first = new Date(y, m, 1);
    const start = new Date(first);
    start.setDate(start.getDate() - start.getDay());
    return Array.from({ length: 42 }, (_, i) => addDays(start, i));
  }, [cursor]);

  const headerLabel = useMemo(() => {
    if (view === 'day') {
      return cursor.toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      });
    }
    if (view === 'week') {
      const end = addDays(weekStart, 6);
      const sameMonth = weekStart.getMonth() === end.getMonth();
      const startFmt = weekStart.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      });
      const endFmt = end.toLocaleDateString('en-US', {
        month: sameMonth ? undefined : 'short',
        day: 'numeric',
        year: 'numeric',
      });
      return `${startFmt} – ${endFmt}`;
    }
    return cursor.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  }, [view, cursor, weekStart]);

  const navigate = (dir: -1 | 1) => {
    setCursor((prev) => {
      const d = new Date(prev);
      if (view === 'month') d.setMonth(d.getMonth() + dir);
      else if (view === 'week') d.setDate(d.getDate() + dir * 7);
      else d.setDate(d.getDate() + dir);
      return d;
    });
  };

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const gridHeight = (END_HOUR - START_HOUR) * HOUR_HEIGHT;

  const TimeGrid = ({ days }: { days: Date[] }) => (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
      <div
        className="min-w-[640px] grid"
        style={{ gridTemplateColumns: `56px repeat(${days.length}, minmax(0, 1fr))` }}
      >
        <div className="border-b border-slate-200 bg-slate-50/80" />
        {days.map((d) => {
          const isToday = sameDay(d, today);
          return (
            <button
              key={d.toISOString()}
              type="button"
              onClick={() => {
                setCursor(new Date(d));
                if (view === 'week') setView('day');
              }}
              className={`border-b border-l border-slate-200 px-2 py-2 text-center ${
                isToday ? 'bg-primary-50' : 'bg-slate-50/80'
              }`}
            >
              <p className="text-[10px] uppercase tracking-wide text-slate-500">
                {d.toLocaleDateString('en-US', { weekday: 'short' })}
              </p>
              <p
                className={`text-sm font-semibold mt-0.5 inline-flex h-7 w-7 items-center justify-center rounded-full ${
                  isToday ? 'bg-primary-600 text-white' : 'text-slate-800'
                }`}
              >
                {d.getDate()}
              </p>
            </button>
          );
        })}

        <div className="relative border-r border-slate-100" style={{ height: gridHeight }}>
          {hours.map((h) => (
            <div
              key={h}
              className="absolute right-2 -translate-y-1/2 text-[10px] text-slate-400 tabular-nums"
              style={{ top: (h - START_HOUR) * HOUR_HEIGHT }}
            >
              {formatHour(h)}
            </div>
          ))}
        </div>

        {days.map((day) => {
          const dayEvents = events.filter((e) => sameDay(e.at, day));
          return (
            <div
              key={`col-${day.toISOString()}`}
              className="relative border-l border-slate-100"
              style={{ height: gridHeight }}
            >
              {hours.map((h) => (
                <button
                  key={h}
                  type="button"
                  onClick={() => onSlotClick?.(setTime(day, h))}
                  className="absolute left-0 right-0 border-t border-slate-100 hover:bg-primary-50/40 transition-colors"
                  style={{
                    top: (h - START_HOUR) * HOUR_HEIGHT,
                    height: HOUR_HEIGHT,
                  }}
                  aria-label={`${day.toLocaleDateString()} at ${formatHour(h)}`}
                />
              ))}
              {dayEvents.map((e) => {
                const { top, height, visible } = eventLayout(e.at, e.durationMinutes);
                if (!visible) return null;
                return (
                  <Link
                    key={`${e.type}-${e.id}`}
                    href={e.href}
                    onClick={(ev) => ev.stopPropagation()}
                    className={`absolute left-1 right-1 z-10 rounded-md border px-1.5 py-1 text-[11px] leading-tight shadow-sm overflow-hidden hover:brightness-95 ${e.color}`}
                    style={{ top, height }}
                    title={e.title}
                  >
                    <p className="font-semibold truncate">{e.title}</p>
                    <p className="opacity-90 truncate text-[10px]">
                      {e.at.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
                      {e.subtitle ? ` · ${e.subtitle}` : ''}
                    </p>
                  </Link>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="inline-flex p-1 rounded-xl bg-slate-100 ring-1 ring-slate-200/80 w-full sm:w-auto">
          {(['month', 'week', 'day'] as View[]).map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => setView(v)}
              className={`flex-1 sm:flex-none px-4 py-2 text-sm font-medium rounded-lg capitalize transition-all ${
                view === v
                  ? 'bg-white text-slate-900 shadow-sm ring-1 ring-slate-200/80'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {v}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-2">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="p-2 border border-slate-200 rounded-lg bg-white hover:bg-slate-50"
            aria-label="Previous"
          >
            <ChevronLeft size={18} />
          </button>
          <span className="text-sm font-semibold text-slate-800 min-w-0 text-center flex-1 sm:flex-none sm:min-w-[200px] sm:max-w-[280px] truncate px-1">
            {headerLabel}
          </span>
          <button
            type="button"
            onClick={() => navigate(1)}
            className="p-2 border border-slate-200 rounded-lg bg-white hover:bg-slate-50"
            aria-label="Next"
          >
            <ChevronRight size={18} />
          </button>
          <button
            type="button"
            onClick={() => setCursor(new Date())}
            className="px-3 py-2 text-sm font-medium border border-slate-200 rounded-lg bg-white hover:bg-slate-50 shrink-0"
          >
            Today
          </button>
        </div>
      </div>

      <div className="flex items-center gap-4 text-xs text-slate-500">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-blue-500" /> Jobs
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-amber-400" /> Tasks
        </span>
        <span className="hidden sm:inline text-slate-400">Click an empty slot to schedule</span>
      </div>

      {view === 'month' && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="grid grid-cols-7 text-xs font-semibold text-slate-500 border-b bg-slate-50/80">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
              <div key={d} className="p-2.5 text-center">
                {d}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7">
            {monthDays.map((d) => {
              const dayEvents = events.filter((e) => sameDay(e.at, d));
              const isToday = sameDay(d, today);
              const inMonth = d.getMonth() === cursor.getMonth();
              return (
                <button
                  key={d.toISOString()}
                  type="button"
                  onClick={() => {
                    setCursor(new Date(d));
                    setView('day');
                  }}
                  className={`min-h-[100px] p-1.5 border-t border-r border-slate-100 text-left hover:bg-slate-50/80 transition-colors ${
                    !inMonth ? 'bg-slate-50/60' : ''
                  } ${isToday ? 'bg-primary-50/50' : ''}`}
                >
                  <span
                    className={`inline-flex h-6 w-6 items-center justify-center text-xs font-semibold rounded-full mb-1 ${
                      isToday ? 'bg-primary-600 text-white' : inMonth ? 'text-slate-800' : 'text-slate-400'
                    }`}
                  >
                    {d.getDate()}
                  </span>
                  <div className="space-y-0.5">
                    {dayEvents.slice(0, 3).map((e) => (
                      <p
                        key={`${e.type}-${e.id}`}
                        className={`text-[10px] px-1 py-0.5 rounded truncate border-l-2 ${
                          e.type === 'Job'
                            ? 'border-blue-500 bg-blue-50 text-blue-900'
                            : 'border-amber-500 bg-amber-50 text-amber-900'
                        }`}
                      >
                        {e.at.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}{' '}
                        {e.title}
                      </p>
                    ))}
                    {dayEvents.length > 3 && (
                      <p className="text-[10px] text-slate-400 pl-1">+{dayEvents.length - 3} more</p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {view === 'week' && <TimeGrid days={weekDays} />}
      {view === 'day' && <TimeGrid days={[cursor]} />}
    </div>
  );
}


