'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  Package,
  FileText,
  ShoppingCart,
  Receipt,
  Settings,
  Inbox,
  HelpCircle,
  Menu,
  X,
  Brain,
} from 'lucide-react';
import { useState } from 'react';
import { IncomingInvoiceStatus, Role } from '@/lib/types';
import { mockIncomingInvoices } from '@/lib/mockData';
import { useLanguage } from '@/components/providers/LanguageProvider';

interface SidebarProps {
  userRole?: Role;
}

const menuItems = [
  {
    href: '/dashboard',
    labelKey: 'nav.dashboard',
    icon: LayoutDashboard,
    roles: [Role.ADMIN, Role.SALES, Role.FINANCE, Role.VIEWER],
  },
  {
    href: '/clients',
    labelKey: 'nav.clients',
    icon: Users,
    roles: [Role.ADMIN, Role.SALES, Role.FINANCE, Role.VIEWER],
  },
  {
    href: '/products',
    labelKey: 'nav.products',
    icon: Package,
    roles: [Role.ADMIN, Role.SALES, Role.FINANCE, Role.VIEWER],
  },
  {
    href: '/quotes',
    labelKey: 'nav.quotes',
    icon: FileText,
    roles: [Role.ADMIN, Role.SALES, Role.FINANCE, Role.VIEWER],
  },
  {
    href: '/orders',
    labelKey: 'nav.orders',
    icon: ShoppingCart,
    roles: [Role.ADMIN, Role.SALES, Role.FINANCE, Role.VIEWER],
  },
  {
    href: '/invoices',
    labelKey: 'nav.salesInvoices',
    icon: Receipt,
    roles: [Role.ADMIN, Role.SALES, Role.FINANCE, Role.VIEWER],
  },
  {
    href: '/inbox',
    labelKey: 'nav.inbox',
    icon: Inbox,
    roles: [Role.ADMIN, Role.SALES, Role.FINANCE, Role.VIEWER],
  },
  {
    href: '/inbox/ai-insights',
    labelKey: 'nav.aiInsights',
    icon: Brain,
    roles: [Role.ADMIN, Role.FINANCE],
  },
  {
    href: '/users',
    labelKey: 'nav.users',
    icon: Users,
    roles: [Role.ADMIN],
  },
  {
    href: '/settings',
    labelKey: 'nav.settings',
    icon: Settings,
    roles: [Role.ADMIN],
  },
  {
    href: '/help',
    labelKey: 'nav.help',
    icon: HelpCircle,
    roles: [Role.ADMIN, Role.SALES, Role.FINANCE, Role.VIEWER],
  },
];

export default function Sidebar({ userRole = Role.ADMIN }: SidebarProps) {
  const pathname = usePathname();
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const { t } = useLanguage();
  const needsReviewCount = mockIncomingInvoices.filter(
    (invoice) => invoice.status === IncomingInvoiceStatus.NEEDS_REVIEW
  ).length;

  const apFocusedRoutesByRole: Record<Role, string[]> = {
    [Role.ADMIN]: [],
    [Role.SALES]: ['/dashboard', '/inbox', '/help'],
    [Role.FINANCE]: ['/dashboard', '/inbox', '/inbox/ai-insights', '/invoices', '/help'],
    [Role.VIEWER]: ['/dashboard', '/inbox', '/help'],
  };

  const filteredMenuItems = menuItems.filter((item) => {
    if (!item.roles.includes(userRole)) return false;
    const allowedRoutes = apFocusedRoutesByRole[userRole];
    if (allowedRoutes.length === 0) return true;
    return allowedRoutes.includes(item.href);
  });

  return (
    <>
      {/* Mobile menu button */}
      <button
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-white rounded-md shadow-md"
        onClick={() => setIsMobileOpen(!isMobileOpen)}
      >
        {isMobileOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Sidebar */}
      <aside
        className={`
          fixed top-0 left-0 h-full w-64 bg-gray-900 text-white z-40
          transform transition-transform duration-300 ease-in-out
          lg:translate-x-0
          ${isMobileOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        <div className="h-full flex flex-col">
          {/* Logo/Brand */}
          <div className="p-6 border-b border-gray-800">
            <h1 className="text-xl font-bold">{t('sidebar.brand')}</h1>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-2">
            {filteredMenuItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsMobileOpen(false)}
                  className={`
                    flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors
                    ${isActive
                      ? 'bg-primary-600 text-white'
                      : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                    }
                  `}
                >
                  <Icon size={20} />
                  <span className="flex-1">{t(item.labelKey)}</span>
                  {item.href === '/inbox' && needsReviewCount > 0 && (
                    <span className="text-xs bg-amber-500 text-white px-2 py-0.5 rounded-full">
                      {needsReviewCount}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>
      </aside>

      {/* Overlay for mobile */}
      {isMobileOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-30"
          onClick={() => setIsMobileOpen(false)}
        />
      )}
    </>
  );
}

