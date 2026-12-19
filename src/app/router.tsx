import { createBrowserRouter } from 'react-router'
import { AppLayout } from '../components/layout/AppLayout'
import { OverviewPage } from '../pages/OverviewPage'
import { SectionPage } from '../pages/SectionPage'
import { UiPreviewPage } from '../pages/UiPreviewPage'

export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      { path: '/ui-preview', element: <UiPreviewPage /> },
      { path: '/', element: <OverviewPage /> },
      { path: '/exceptions', element: <SectionPage title="Exceptions" /> },
      { path: '/executions', element: <SectionPage title="Executions" /> },
      { path: '/analytics', element: <SectionPage title="Analytics" /> },
      { path: '/audit-history', element: <SectionPage title="Audit History" /> },
      { path: '/settings', element: <SectionPage title="Settings" /> },
    ],
  },
])
