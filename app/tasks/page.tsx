'use client';

import CrmLayout from '@/components/crm/layout/CrmLayout';
import CrmHeader from '@/components/crm/layout/CrmHeader';
import PageHeader from '@/components/crm/ui/PageHeader';
import DraggableKanban, { KanbanCardMeta } from '@/components/crm/ui/DraggableKanban';
import { useCrm } from '@/lib/crm/useCrm';
import type { Task, TaskStatus } from '@/lib/crm/types';
import { getJob } from '@/lib/crm/helpers';
import { addActivity } from '@/lib/crm/store';
import { useToast } from '@/components/crm/providers/ToastProvider';

const TASK_COLUMNS: TaskStatus[] = ['To Do', 'In Progress', 'Done'];

export default function TasksPage() {
  const { data, update } = useCrm();
  const { toast } = useToast();

  const columns = TASK_COLUMNS.map((status) => ({
    status,
    items: data.tasks.filter((t) => t.status === status),
  }));

  return (
    <CrmLayout>
      <CrmHeader title="Tasks" />
      <main className="flex-1 p-4 sm:p-6">
        <PageHeader title="Tasks" subtitle="To Do → In Progress → Done" actionLabel="New Task" actionHref="/tasks/new" />
        <DraggableKanban<Task>
          columns={columns}
          getHref={(t) => `/tasks/${t.id}`}
          onStatusChange={(id, status) => {
            update((s) =>
              addActivity(
                { ...s, tasks: s.tasks.map((t) => (t.id === id ? { ...t, status: status as TaskStatus } : t)) },
                { description: `Task moved to ${status}`, entityType: 'Task', entityId: id }
              )
            );
            toast('Task updated');
          }}
          renderCard={(task) => (
            <KanbanCardMeta
              title={task.title}
              subtitle={task.dueDate ? `Due ${task.dueDate}` : undefined}
              meta={task.jobId ? `Job: ${getJob(task.jobId)?.title ?? '—'}` : undefined}
            />
          )}
        />
      </main>
    </CrmLayout>
  );
}
