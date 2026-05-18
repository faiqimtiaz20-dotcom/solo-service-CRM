import type { CrmState } from './types';
import {
  mockContacts,
  mockJobs,
  mockTasks,
  mockQuotes,
  mockInvoices,
  mockServices,
  mockCommunications,
  mockCallLogs,
  mockActivities,
  mockNotifications,
  businessSettings,
} from './mockData';

const defaultNavLabels = {
  dashboard: 'Dashboard',
  jobs: 'Jobs',
  tasks: 'Tasks',
  schedule: 'Schedule',
  communications: 'Communications',
  contacts: 'Contacts',
  quotes: 'Quotes',
  invoices: 'Invoices',
  aiReceptionist: 'AI Receptionist',
  settings: 'Settings',
};

const defaultAvailability = {
  monday: { enabled: true, start: '08:00', end: '17:00' },
  tuesday: { enabled: true, start: '08:00', end: '17:00' },
  wednesday: { enabled: true, start: '08:00', end: '17:00' },
  thursday: { enabled: true, start: '08:00', end: '17:00' },
  friday: { enabled: true, start: '08:00', end: '17:00' },
  saturday: { enabled: false, start: '09:00', end: '13:00' },
  sunday: { enabled: false, start: '09:00', end: '13:00' },
  slotDurationMinutes: 60,
  bufferMinutes: 15,
};

const defaultDocuments = {
  quotePrefix: 'QT',
  invoicePrefix: 'INV',
  defaultTaxRate: 8,
  defaultDueDays: 14,
  defaultTerms: 'Net 14. Thank you for your business.',
};

const extraContacts = Array.from({ length: 10 }, (_, i) => {
  const n = i + 6;
  return {
    id: `c${n}`,
    name: `Customer ${n}`,
    email: `customer${n}@email.com`,
    phone: `(555) 101-22${String(n).padStart(2, '0')}`,
    address: `${100 + n} Main St`,
    tags: i % 2 === 0 ? ['Residential'] : ['Commercial'],
    notes: '',
    lastActivityAt: new Date(Date.now() - n * 86400000).toISOString(),
  };
});

const extraJobs: typeof mockJobs = Array.from({ length: 14 }, (_, i) => {
  const statuses = ['New', 'Quoted', 'Scheduled', 'In Progress', 'Completed'] as const;
  const contactId = `c${(i % 15) + 1}`;
  return {
    id: `j-extra-${i}`,
    title: `Service job #${i + 7}`,
    contactId: contactId === 'c6' ? 'c1' : contactId,
    status: statuses[i % statuses.length],
    scheduledAt: i % 3 === 0 ? new Date(Date.now() + i * 86400000).toISOString() : null,
    address: `${200 + i} Service Rd`,
    description: 'Routine service visit',
    notes: '',
    total: 50 + i * 15,
    checklist: [],
    photos: [],
    createdAt: new Date(Date.now() - i * 43200000).toISOString(),
  };
});

const extraTasks = Array.from({ length: 8 }, (_, i) => ({
  id: `t-extra-${i}`,
  title: `Follow-up task ${i + 6}`,
  status: (['To Do', 'In Progress', 'Done'] as const)[i % 3],
  dueDate: new Date(Date.now() + i * 86400000).toISOString().slice(0, 10),
  priority: (['Low', 'Medium', 'High'] as const)[i % 3],
  notes: '',
}));

const extraQuotes = Array.from({ length: 7 }, (_, i) => {
  const subtotal = 80 + i * 20;
  const tax = subtotal * 0.08;
  return {
    id: `q-extra-${i}`,
    number: `QT-10${50 + i}`,
    publicToken: `qt-10${50 + i}`,
    contactId: `c${(i % 5) + 1}`,
    status: (['Draft', 'Sent', 'Accepted', 'Declined', 'Expired'] as const)[i % 5],
    lineItems: [{ id: `li-e${i}`, description: 'Service package', quantity: 1, unitPrice: subtotal }],
    subtotal,
    tax,
    total: subtotal + tax,
    validUntil: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
    notes: '',
    createdAt: new Date(Date.now() - i * 86400000).toISOString(),
  };
});

const extraInvoices = Array.from({ length: 7 }, (_, i) => {
  const subtotal = 100 + i * 25;
  const tax = subtotal * 0.08;
  return {
    id: `i-extra-${i}`,
    number: `INV-9${10 + i}`,
    publicToken: `inv-9${10 + i}`,
    contactId: `c${(i % 5) + 1}`,
    status: (['Draft', 'Sent', 'Paid', 'Overdue'] as const)[i % 4],
    lineItems: [{ id: `li-i${i}`, description: 'Completed work', quantity: 1, unitPrice: subtotal }],
    subtotal,
    tax,
    total: subtotal + tax,
    dueDate: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
    notes: '',
    createdAt: new Date(Date.now() - i * 86400000).toISOString(),
  };
});

export function createInitialCrmState(): CrmState {
  const jobsWithLineItems = mockJobs.map((j) => ({
    ...j,
    lineItems: j.lineItems ?? [
      { id: `jl-${j.id}`, description: j.description || j.title, quantity: 1, unitPrice: j.total },
    ],
  }));

  return {
    contacts: [...mockContacts, ...extraContacts],
    jobs: [...jobsWithLineItems, ...extraJobs],
    tasks: [...mockTasks, ...extraTasks],
    quotes: [...mockQuotes, ...extraQuotes],
    invoices: [...mockInvoices, ...extraInvoices],
    services: [...mockServices],
    communications: [...mockCommunications],
    callLogs: [...mockCallLogs],
    activities: [...mockActivities],
    notifications: [...mockNotifications],
    business: { ...businessSettings, address: '123 Business Park', timezone: 'America/New_York', currency: 'USD' },
    navLabels: { ...defaultNavLabels },
    availability: { ...defaultAvailability },
    documentDefaults: { ...defaultDocuments },
  };
}
