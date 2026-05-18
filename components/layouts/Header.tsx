'use client';

import { User, LogOut } from 'lucide-react';
import { useState } from 'react';
import { Role, User as UserType } from '@/lib/types';
import { useLanguage } from '@/components/providers/LanguageProvider';

interface HeaderProps {
  user?: UserType;
  onLogout?: () => void;
}

export default function Header({ user, onLogout }: HeaderProps) {
  const [showUserMenu, setShowUserMenu] = useState(false);
  const { language, setLanguage, t } = useLanguage();
  const roleLabel = (() => {
    switch (user?.role) {
      case Role.ADMIN:
        return t('role.admin');
      case Role.FINANCE:
        return t('role.reviewer');
      case Role.SALES:
        return t('role.user');
      case Role.VIEWER:
        return t('role.viewer');
      default:
        return user?.role || t('header.user');
    }
  })();

  return (
    <header className="bg-white shadow-sm border-b border-gray-200 h-16 flex items-center justify-between px-6 lg:pl-72">
      <div className="flex-1">
        {/* Breadcrumbs or page title can go here */}
      </div>
      <div className="flex items-center space-x-4">
        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value as 'en' | 'nl')}
          className="px-2 py-1 border border-gray-300 rounded-md text-sm text-gray-700"
          aria-label="Language"
        >
          <option value="en">{t('lang.english')}</option>
          <option value="nl">{t('lang.dutch')}</option>
        </select>
        <div className="relative">
          <button
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="flex items-center space-x-2 px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <User size={20} className="text-gray-600" />
            <span className="text-sm font-medium text-gray-700">
              {user?.name || t('header.user')}
            </span>
            <span className="text-xs text-gray-500">({roleLabel})</span>
          </button>
          {showUserMenu && (
            <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50">
              <div className="px-4 py-2 border-b border-gray-200">
                <p className="text-sm font-medium text-gray-900">{user?.name}</p>
                <p className="text-xs text-gray-500">{user?.email}</p>
              </div>
              {onLogout && (
                <button
                  onClick={onLogout}
                  className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center space-x-2"
                >
                  <LogOut size={16} />
                  <span>{t('header.logout')}</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

