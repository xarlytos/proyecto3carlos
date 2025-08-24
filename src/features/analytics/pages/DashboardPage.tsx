import React from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { PageHeader } from '../../../components/PageHeader';
import { KpiCards } from '../components/KpiCards';
import { FunnelChart } from '../components/FunnelChart';
import { Building2, Users, Target, Calendar } from 'lucide-react';

export const DashboardPage: React.FC = () => {
  const { t } = useTranslation();

  const { data: kpis, isLoading: kpisLoading } = useQuery({
    queryKey: ['analytics', 'kpis'],
    queryFn: async () => {
      const response = await fetch('/api/analytics/kpis');
      if (!response.ok) throw new Error('Failed to fetch KPIs');
      return response.json();
    },
  });

  const { data: funnel, isLoading: funnelLoading } = useQuery({
    queryKey: ['analytics', 'funnel'],
    queryFn: async () => {
      const response = await fetch('/api/analytics/funnel');
      if (!response.ok) throw new Error('Failed to fetch funnel data');
      return response.json();
    },
  });

  const quickActions = [
    {
      name: 'New Property',
      href: '/properties/new',
      icon: Building2,
      color: 'bg-blue-500',
    },
    {
      name: 'New Lead',
      href: '/leads/new',
      icon: Users,
      color: 'bg-green-500',
    },
    {
      name: 'AI Matching',
      href: '/matching',
      icon: Target,
      color: 'bg-purple-500',
    },
    {
      name: 'Schedule Visit',
      href: '/schedule',
      icon: Calendar,
      color: 'bg-orange-500',
    },
  ];

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <PageHeader title={t('navigation.dashboard')} />
      
      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-7xl mx-auto space-y-8">
          {/* Welcome Section */}
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl p-8 text-white">
            <h2 className="text-3xl font-bold mb-2">Welcome to InmoFlow AI</h2>
            <p className="text-blue-100 text-lg">
              Manage your real estate business with AI-powered insights
            </p>
          </div>

          {/* Quick Actions */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Quick Actions
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {quickActions.map((action) => {
                const Icon = action.icon;
                return (
                  <Link
                    key={action.name}
                    to={action.href}
                    className="flex items-center p-4 bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-md transition-shadow group"
                  >
                    <div className={`${action.color} rounded-lg p-3 group-hover:scale-110 transition-transform`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <span className="ml-3 font-medium text-gray-900 dark:text-white">
                      {action.name}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* KPI Cards */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              {t('analytics.kpis')}
            </h3>
            <KpiCards data={kpis} loading={kpisLoading} />
          </div>

          {/* Sales Funnel */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              {t('analytics.funnel')}
            </h3>
            <FunnelChart data={funnel} loading={funnelLoading} />
          </div>
        </div>
      </div>
    </div>
  );
};