'use client';

import { useParams } from 'next/navigation';
import InvoiceDetailView from '@/components/crm/invoices/InvoiceDetailView';

export default function InvoiceDetailPage() {
  const params = useParams();
  return <InvoiceDetailView invoiceId={params.id as string} />;
}
