'use client';

import Link from 'next/link';
import CrmLayout from '@/components/crm/layout/CrmLayout';
import CrmHeader from '@/components/crm/layout/CrmHeader';
import { useCrm } from '@/lib/crm/useCrm';
import { Building2, Palette, FileText, Clock, Bell, Wrench, Tag, User, Database } from 'lucide-react';

function useSettingsLinks() {
  const { data } = useCrm();
  return [
    { href: '/settings/business', label: 'Business profile', icon: Building2, desc: data.business.name },
    { href: '/settings/branding', label: 'Branding', icon: Palette, desc: 'Logo, accent color, footer' },
    { href: '/settings/documents', label: 'Quote & invoice defaults', icon: FileText, desc: 'Terms, tax, prefixes' },
    { href: '/settings/availability', label: 'Availability', icon: Clock, desc: 'Working hours for Schedule' },
    { href: '/settings/services', label: 'Services catalog', icon: Wrench, desc: `${data.services.length} services` },
    { href: '/settings/labels', label: 'Navigation labels', icon: Tag, desc: 'Rename sidebar items' },
    { href: '/settings/account', label: 'Account', icon: User, desc: data.business.email },
    { href: '/settings/data', label: 'Data export & import', icon: Database, desc: 'Backup or restore JSON' },
    { href: '/settings/notifications', label: 'Notifications', icon: Bell, desc: 'Reminders and alerts' },
  ];
}

export default function SettingsPage() {
  const links = useSettingsLinks();
  return (
    <CrmLayout>
      <CrmHeader title="Settings" />
      <main className="flex-1 p-4 sm:p-6 max-w-2xl">
        <ul className="space-y-2">
          {links.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.href}>
                <Link href={item.href} className="flex items-center gap-4 bg-white rounded-xl border border-slate-200 p-4 hover:border-primary-300">
                  <Icon className="text-slate-400" size={22} />
                  <span className="flex-1">
                    <p className="font-medium text-slate-900">{item.label}</p>
                    <p className="text-sm text-slate-500">{item.desc}</p>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </main>
    </CrmLayout>
  );
}
