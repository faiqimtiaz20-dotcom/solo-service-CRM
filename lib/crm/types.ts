export type JobStatus = 'New' | 'Quoted' | 'Scheduled' | 'In Progress' | 'Completed';

export type TaskStatus = 'To Do' | 'In Progress' | 'Done';

export type QuoteStatus = 'Draft' | 'Sent' | 'Accepted' | 'Declined' | 'Expired';

export type InvoiceStatus = 'Draft' | 'Sent' | 'Paid' | 'Overdue' | 'Cancelled';

export type CommType = 'SMS' | 'Email' | 'Phone';

export interface Contact {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  tags: string[];
  notes: string;
  lastActivityAt: string;
}

export interface ServiceItem {
  id: string;
  name: string;
  description: string;
  price: number;
  durationMinutes: number;
  active: boolean;
}

export interface LineItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface JobPhoto {
  id: string;
  url: string;
  caption: string;
  uploadedAt: string;
}

export interface Job {
  id: string;
  title: string;
  contactId: string;
  status: JobStatus;
  scheduledAt: string | null;
  address: string;
  description: string;
  notes: string;
  total: number;
  quoteId?: string;
  lineItems?: LineItem[];
  checklist: { id: string; label: string; done: boolean }[];
  photos: JobPhoto[];
  createdAt: string;
}

export interface Task {
  id: string;
  title: string;
  status: TaskStatus;
  dueDate: string | null;
  priority: 'Low' | 'Medium' | 'High';
  jobId?: string;
  notes: string;
}

export interface Quote {
  id: string;
  number: string;
  publicToken: string;
  contactId: string;
  status: QuoteStatus;
  lineItems: LineItem[];
  subtotal: number;
  discountPercent?: number;
  tax: number;
  total: number;
  validUntil: string;
  notes: string;
  sentAt?: string;
  createdAt: string;
}

export interface Invoice {
  id: string;
  number: string;
  publicToken: string;
  contactId: string;
  jobId?: string;
  quoteId?: string;
  status: InvoiceStatus;
  lineItems: LineItem[];
  subtotal: number;
  discountPercent?: number;
  tax: number;
  total: number;
  dueDate: string;
  notes: string;
  paidAt?: string;
  paymentMethod?: string;
  paymentReference?: string;
  sentAt?: string;
  createdAt: string;
}

export interface Communication {
  id: string;
  type: CommType;
  contactId: string;
  direction: 'Inbound' | 'Outbound';
  subject?: string;
  body: string;
  durationMinutes?: number;
  occurredAt: string;
}

export interface CallLog {
  id: string;
  contactId: string;
  direction: 'Inbound' | 'Outbound';
  durationMinutes: number;
  summary: string;
  transcript?: string;
  occurredAt: string;
  handledByAi: boolean;
}

export interface Activity {
  id: string;
  description: string;
  entityType: 'Job' | 'Quote' | 'Invoice' | 'Contact' | 'Call' | 'Task';
  entityId: string;
  occurredAt: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface BusinessSettings {
  name: string;
  phone: string;
  email: string;
  address?: string;
  timezone?: string;
  currency?: string;
  accentColor: string;
  callCreditsRemaining: number;
  callCreditsTotal: number;
  documentFooter?: string;
  logoUrl?: string;
}

export interface NavLabels {
  dashboard: string;
  jobs: string;
  tasks: string;
  schedule: string;
  communications: string;
  contacts: string;
  quotes: string;
  invoices: string;
  aiReceptionist: string;
  settings: string;
}

export interface AvailabilitySettings {
  monday: { enabled: boolean; start: string; end: string };
  tuesday: { enabled: boolean; start: string; end: string };
  wednesday: { enabled: boolean; start: string; end: string };
  thursday: { enabled: boolean; start: string; end: string };
  friday: { enabled: boolean; start: string; end: string };
  saturday: { enabled: boolean; start: string; end: string };
  sunday: { enabled: boolean; start: string; end: string };
  slotDurationMinutes: number;
  bufferMinutes: number;
}

export interface DocumentDefaults {
  quotePrefix: string;
  invoicePrefix: string;
  defaultTaxRate: number;
  defaultDueDays: number;
  defaultTerms: string;
}

export interface CrmState {
  contacts: Contact[];
  jobs: Job[];
  tasks: Task[];
  quotes: Quote[];
  invoices: Invoice[];
  services: ServiceItem[];
  communications: Communication[];
  callLogs: CallLog[];
  activities: Activity[];
  notifications: Notification[];
  business: BusinessSettings;
  navLabels: NavLabels;
  availability: AvailabilitySettings;
  documentDefaults: DocumentDefaults;
}
