import React from 'react';
import { Outlet, NavLink, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Home,
  Building2,
  Users,
  Target,
  Calculator,
  Calendar,
  Share,
  Megaphone,
  FileText,
  BarChart3,
  Settings,
} from 'lucide-react';

const navigation = [
  { name: 'dashboard', href: '/dashboard', icon: Home },
  { name: 'properties', href: '/properties', icon: Building2 },
  { name: 'leads', href: '/leads', icon: Users },
  { name: 'matching', href: '/matching', icon: Target },
  { name: 'valuations', href: '/valuations', icon: Calculator },
  { name: 'schedule', href: '/schedule', icon: Calendar },
  { name: 'publishing', href: '/publishing', icon: Share },
  { name: 'marketing', href: '/marketing', icon: Megaphone },
  { name: 'contracts', href: '/contracts', icon: FileText },
  { name: 'analytics', href: '/analytics', icon: BarChart3 },
  { name: 'settings', href: '/settings', icon: Settings },
];

export const Layout: React.FC = () => {
  const { t } = useTranslation();
  const location = useLocation();

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-900">
      {/* Sidebar */}
      <nav className="w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex flex-col">
        <div className="p-6">
          <div className="flex items-center space-x-2">
            <Building2 className="w-8 h-8 text-blue-600" />
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">InmoFlow AI</h1>
          </div>
        </div>

        <div className="flex-1 px-4 space-y-2">
          {navigation.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname.startsWith(item.href);

            return (
              <NavLink
                key={item.name}
                to={item.href}
                className={`flex items-center px-4 py-2 text-sm rounded-lg transition-colors ${
                  isActive
                    ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300'
                    : 'text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700'
                }`}
              >
                <Icon className="w-5 h-5 mr-3" />
                {t(`navigation.${item.name}`)}
              </NavLink>
            );
          })}
        </div>
      </nav>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <Outlet />
      </div>
    </div>
  );
};