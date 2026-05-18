const styles: Record<string, string> = {
  New: 'bg-blue-100 text-blue-800',
  Quoted: 'bg-violet-100 text-violet-800',
  Scheduled: 'bg-indigo-100 text-indigo-800',
  'In Progress': 'bg-amber-100 text-amber-800',
  Completed: 'bg-emerald-100 text-emerald-800',
  'To Do': 'bg-slate-100 text-slate-700',
  Done: 'bg-emerald-100 text-emerald-800',
  Draft: 'bg-slate-100 text-slate-700',
  Sent: 'bg-blue-100 text-blue-800',
  Accepted: 'bg-emerald-100 text-emerald-800',
  Declined: 'bg-red-100 text-red-800',
  Expired: 'bg-orange-100 text-orange-800',
  Paid: 'bg-emerald-100 text-emerald-800',
  Overdue: 'bg-red-100 text-red-800',
  Cancelled: 'bg-slate-100 text-slate-600',
  SMS: 'bg-green-100 text-green-800',
  Email: 'bg-sky-100 text-sky-800',
  Phone: 'bg-purple-100 text-purple-800',
};

export default function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${
        styles[status] ?? 'bg-slate-100 text-slate-700'
      }`}
    >
      {status}
    </span>
  );
}
