import { createBrowserRouter } from 'react-router'
import { AppLayout } from '../components/layout/AppLayout'
import { SectionPage } from '../pages/SectionPage'

export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      { path: '/', element: <SectionPage title="Overview" /> },
      { path: '/exceptions', element: <SectionPage title="Exceptions" /> },
      { path: '/executions', element: <SectionPage title="Executions" /> },
      { path: '/analytics', element: <SectionPage title="Analytics" /> },
      { path: '/audit-history', element: <SectionPage title="Audit History" /> },
      { path: '/settings', element: <SectionPage title="Settings" /> },
    ],
  },
])
