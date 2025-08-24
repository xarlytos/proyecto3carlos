import React from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { LoginPage } from '../features/auth/pages/LoginPage';
import { DashboardPage } from '../features/analytics/pages/DashboardPage';
import { AnalyticsPage } from '../features/analytics/pages/AnalyticsPage';
import { PropertiesListPage } from '../features/properties/pages/PropertiesListPage';
import { LeadsListPage } from '../features/leads/pages/LeadsListPage';
import { MatchingPage } from '../features/matching/pages/MatchingPage';
import { ValuationPage } from '../features/valuations/pages/ValuationPage';
import { SchedulePage } from '../features/schedule/pages/SchedulePage';
import { PublishingPage } from '../features/publishing/pages/PublishingPage';
import { MarketingPage } from '../features/marketing/pages/MarketingPage';
import { ContractsPage } from '../features/contracts/pages/ContractsPage';
import { SettingsPage } from '../features/settings/pages/SettingsPage';

// Route guard component
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const user = localStorage.getItem('user');
  if (!user) {
    return <Navigate to="/auth/login" replace />;
  }
  return <>{children}</>;
};

export const router = createBrowserRouter([
  {
    path: '/auth/login',
    element: <LoginPage />,
  },
  {
    path: '/',
    element: (
      <ProtectedRoute>
        <Layout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <Navigate to="/dashboard" replace />,
      },
      {
        path: 'dashboard',
        element: <DashboardPage />,
      },
      {
        path: 'properties',
        element: <PropertiesListPage />,
      },
      {
        path: 'leads',
        element: <LeadsListPage />,
      },
      {
        path: 'matching',
        element: <MatchingPage />,
      },
      {
        path: 'valuations',
        element: <ValuationPage />,
      },
      {
        path: 'schedule',
        element: <SchedulePage />,
      },
      {
        path: 'publishing',
        element: <PublishingPage />,
      },
      {
        path: 'marketing',
        element: <MarketingPage />,
      },
      {
        path: 'contracts',
        element: <ContractsPage />,
      },
      {
        path: 'analytics',
        element: <AnalyticsPage />,
      },
      {
        path: 'settings',
        element: <SettingsPage />,
      },
    ],
  },
]);