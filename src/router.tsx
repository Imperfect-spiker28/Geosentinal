import React, { Suspense } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import { MainLayout } from './layouts/MainLayout';

// Code-split every route — lazy load pages
const DashboardPage = React.lazy(() => import('./pages/DashboardPage'));
const NodesPage = React.lazy(() => import('./pages/NodesPage'));
const NodeDetailPage = React.lazy(() => import('./pages/NodeDetailPage'));
const LiveDataPage = React.lazy(() => import('./pages/LiveDataPage'));
const AlertsPage = React.lazy(() => import('./pages/AlertsPage'));
const HistoryPage = React.lazy(() => import('./pages/HistoryPage'));
const AnalyticsPage = React.lazy(() => import('./pages/AnalyticsPage'));
const SettingsPage = React.lazy(() => import('./pages/SettingsPage'));

/** Page loading fallback — matches skeleton aesthetic */
const PageLoader: React.FC = () => (
  <div className="space-y-4 animate-pulse">
    <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded-lg w-48" />
    <div className="h-[120px] bg-gray-200 dark:bg-gray-700 rounded-[12px]" />
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="h-[90px] bg-gray-200 dark:bg-gray-700 rounded-[12px]" />
      ))}
    </div>
  </div>
);

function withSuspense(Component: React.LazyExoticComponent<React.FC>): React.ReactNode {
  return (
    <Suspense fallback={<PageLoader />}>
      <Component />
    </Suspense>
  );
}

export const router = createBrowserRouter([
  {
    path: '/',
    element: <MainLayout />,
    children: [
      { index: true, element: withSuspense(DashboardPage) },
      { path: 'nodes', element: withSuspense(NodesPage) },
      { path: 'nodes/:nodeId', element: withSuspense(NodeDetailPage) },
      { path: 'live-data', element: withSuspense(LiveDataPage) },
      { path: 'alerts', element: withSuspense(AlertsPage) },
      { path: 'history', element: withSuspense(HistoryPage) },
      { path: 'analytics', element: withSuspense(AnalyticsPage) },
      { path: 'settings', element: withSuspense(SettingsPage) },
    ],
  },
]);
