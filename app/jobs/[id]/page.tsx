'use client';

import { useParams } from 'next/navigation';
import JobDetailView from '@/components/crm/jobs/JobDetailView';

export default function JobDetailPage() {
  const params = useParams();
  return <JobDetailView jobId={params.id as string} />;
}
