import { createBrowserRouter } from 'react-router'
import { AppLayout } from '../components/layout/AppLayout'
import { OverviewPage } from '../pages/OverviewPage'
import { ExceptionsPage } from '../pages/ExceptionsPage'
import { ExceptionDetailsPage } from '../pages/ExceptionDetailsPage'
import { UiPreviewPage } from '../pages/UiPreviewPage'
import { AuditHistoryPage } from '../pages/AuditHistoryPage'
import { ExecutionHistoryPage } from '../pages/ExecutionHistoryPage'
import { ExecutionDetailsPage } from '../pages/ExecutionDetailsPage'
import { AnalyticsPage } from '../pages/AnalyticsPage'
import { SettingsPage } from '../pages/SettingsPage'
import { NotFoundPage } from '../pages/NotFoundPage'

export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      { path: '/ui-preview', element: <UiPreviewPage /> },
      { path: '/', element: <OverviewPage /> },
      { path: '/exceptions', element: <ExceptionsPage /> },
      { path: '/exceptions/:exceptionId', element: <ExceptionDetailsPage /> },
      { path: '/executions', element: <ExecutionHistoryPage /> },
      { path: '/executions/:executionId', element: <ExecutionDetailsPage /> },
      { path: '/analytics', element: <AnalyticsPage /> },
      { path: '/audit-history', element: <AuditHistoryPage /> },
      { path: '/settings', element: <SettingsPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
