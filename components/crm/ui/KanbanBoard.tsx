'use client';

import Link from 'next/link';
import StatusBadge from './StatusBadge';

export interface KanbanColumn<T extends { id: string; status: string }> {
  status: string;
  items: T[];
}

interface KanbanBoardProps<T extends { id: string; status: string }> {
  columns: KanbanColumn<T>[];
  renderCard: (item: T) => React.ReactNode;
  getHref: (item: T) => string;
}

export default function KanbanBoard<T extends { id: string; status: string }>({
  columns,
  renderCard,
  getHref,
}: KanbanBoardProps<T>) {
  return (
    <div className="flex gap-4 overflow-x-auto pb-4 -mx-1 px-1">
      {columns.map((col) => (
        <div
          key={col.status}
          className="flex-shrink-0 w-72 bg-slate-100/80 rounded-xl border border-slate-200"
        >
          <div className="p-3 border-b border-slate-200 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-800">{col.status}</h3>
            <span className="text-xs text-slate-500 bg-white px-2 py-0.5 rounded-full">
              {col.items.length}
            </span>
          </div>
          <div className="p-2 space-y-2 min-h-[120px] max-h-[calc(100vh-280px)] overflow-y-auto">
            {col.items.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-6">No items</p>
            ) : (
              col.items.map((item) => (
                <Link
                  key={item.id}
                  href={getHref(item)}
                  className="block bg-white rounded-lg border border-slate-200 p-3 shadow-sm hover:border-primary-300 hover:shadow transition-shadow"
                >
                  {renderCard(item)}
                </Link>
              ))
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

export function KanbanCardMeta({
  title,
  subtitle,
  meta,
  status,
}: {
  title: string;
  subtitle?: string;
  meta?: string;
  status?: string;
}) {
  return (
    <>
      <div className="flex items-start justify-between gap-2">
        <p className="font-medium text-sm text-slate-900 line-clamp-2">{title}</p>
        {status && <StatusBadge status={status} />}
      </div>
      {subtitle && <p className="text-xs text-slate-500 mt-1">{subtitle}</p>}
      {meta && <p className="text-xs text-slate-400 mt-1">{meta}</p>}
    </>
  );
}

