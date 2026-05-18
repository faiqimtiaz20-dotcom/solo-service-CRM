'use client';

import { useParams } from 'next/navigation';
import QuoteDetailView from '@/components/crm/quotes/QuoteDetailView';

export default function QuoteDetailPage() {
  const params = useParams();
  return <QuoteDetailView quoteId={params.id as string} />;
}
