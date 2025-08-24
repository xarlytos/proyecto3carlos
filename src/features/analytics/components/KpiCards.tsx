import React from 'react';
import { useTranslation } from 'react-i18next';
import { Building2, Users, Calendar, TrendingUp } from 'lucide-react';

interface KpiData {
  activeProperties: number;
  newLeads: number;
  visitsThisWeek: number;
  conversionRate: number;
}

interface KpiCardsProps {
  data?: KpiData;
  loading: boolean;
}

export const KpiCards: React.FC<KpiCardsProps> = ({ data, loading }) => {
  const { t } = useTranslation();

  const kpis = [
    {
      name: t('analytics.activeProperties'),
      value: data?.activeProperties || 0,
      icon: Building2,
      color: 'bg-blue-500',
    },
    {
      name: t('analytics.newLeads'),
      value: data?.newLeads || 0,
      icon: Users,
      color: 'bg-green-500',
    },
    {
      name: t('analytics.visitsThisWeek'),
      value: data?.visitsThisWeek || 0,
      icon: Calendar,
      color: 'bg-purple-500',
    },
    {
      name: t('analytics.conversionRate'),
      value: `${data?.conversionRate || 0}%`,
      icon: TrendingUp,
      color: 'bg-orange-500',
    },
  ];

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 animate-pulse">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
              <div className="ml-4 flex-1">
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-20 mb-2"></div>
                <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-12"></div>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {kpis.map((kpi, index) => {
        const Icon = kpi.icon;
        return (
          <div
            key={index}
            className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center">
              <div className={`${kpi.color} rounded-lg p-3`}>
                <Icon className="w-6 h-6 text-white" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  {kpi.name}
                </p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {kpi.value}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};