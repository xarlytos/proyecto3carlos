import React from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { PageHeader } from '../../../components/PageHeader';
import { KpiCards } from '../components/KpiCards';
import { FunnelChart } from '../components/FunnelChart';
import { ActivityChart } from '../components/ActivityChart';

export const AnalyticsPage: React.FC = () => {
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

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <PageHeader title={t('analytics.title')} />
      
      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-7xl mx-auto space-y-8">
          {/* KPI Cards */}
          <div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
              {t('analytics.kpis')}
            </h2>
            <KpiCards data={kpis} loading={kpisLoading} />
          </div>

          {/* Charts Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                {t('analytics.funnel')}
              </h2>
              <FunnelChart data={funnel} loading={funnelLoading} />
            </div>
            
            <div>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                {t('analytics.activity')}
              </h2>
              <ActivityChart />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};