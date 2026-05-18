import Link from 'next/link';
import { Inbox } from 'lucide-react';

export default function EmptyState({
  title,
  message,
  actionLabel,
  actionHref,
}: {
  title: string;
  message?: string;
  actionLabel?: string;
  actionHref?: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
      <Inbox className="text-slate-300 mb-3" size={40} />
      <p className="font-medium text-slate-800">{title}</p>
      {message && <p className="text-sm text-slate-500 mt-1 max-w-sm">{message}</p>}
      {actionHref && actionLabel && (
        <Link href={actionHref} className="mt-4 px-4 py-2 bg-primary-600 text-white text-sm rounded-lg hover:bg-primary-700">
          {actionLabel}
        </Link>
      )}
    </div>
  );
}
