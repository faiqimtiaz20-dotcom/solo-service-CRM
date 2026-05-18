'use client';

import { useState } from 'react';
import Link from 'next/link';
import { KanbanCardMeta } from './KanbanBoard';

export interface KanbanColumn<T extends { id: string; status: string }> {
  status: string;
  items: T[];
}

interface Props<T extends { id: string; status: string }> {
  columns: KanbanColumn<T>[];
  renderCard: (item: T) => React.ReactNode;
  getHref: (item: T) => string;
  onStatusChange: (itemId: string, newStatus: string) => void;
}

export default function DraggableKanban<T extends { id: string; status: string }>({
  columns,
  renderCard,
  getHref,
  onStatusChange,
}: Props<T>) {
  const [draggingId, setDraggingId] = useState<string | null>(null);

  return (
    <div className="flex gap-4 overflow-x-auto pb-4 -mx-1 px-1">
      {columns.map((col) => (
        <div
          key={col.status}
          className="flex-shrink-0 w-72 bg-slate-100/80 rounded-xl border border-slate-200"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const id = e.dataTransfer.getData('text/plain');
            if (id) onStatusChange(id, col.status);
            setDraggingId(null);
          }}
        >
          <div className="p-3 border-b border-slate-200 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-800">{col.status}</h3>
            <span className="text-xs text-slate-500 bg-white px-2 py-0.5 rounded-full">{col.items.length}</span>
          </div>
          <div className="p-2 space-y-2 min-h-[120px] max-h-[calc(100vh-280px)] overflow-y-auto">
            {col.items.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-6">Drop here</p>
            ) : (
              col.items.map((item) => (
                <div
                  key={item.id}
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData('text/plain', item.id);
                    setDraggingId(item.id);
                  }}
                  onDragEnd={() => setDraggingId(null)}
                  className={`bg-white rounded-lg border p-3 shadow-sm cursor-grab active:cursor-grabbing ${
                    draggingId === item.id ? 'opacity-50 border-primary-400' : 'border-slate-200'
                  }`}
                >
                  <Link href={getHref(item)} className="block" onClick={(e) => draggingId && e.preventDefault()}>
                    {renderCard(item)}
                  </Link>
                </div>
              ))
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

export { KanbanCardMeta };
