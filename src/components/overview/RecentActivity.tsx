import { Activity, AlertTriangle, CheckCircle2, RotateCcw, XCircle } from 'lucide-react'
import { Card } from '../ui'
import type { ActivityKind, RecentActivityItem } from '../../types/overview'

interface RecentActivityProps {
  items: RecentActivityItem[]
}

const activityAppearance: Record<ActivityKind, { label: string; className: string; icon: typeof CheckCircle2 }> = {
  success: { label: 'Succeeded', className: 'success', icon: CheckCircle2 },
  review: { label: 'Needs review', className: 'review', icon: AlertTriangle },
  failure: { label: 'Failed', className: 'failure', icon: XCircle },
  retry: { label: 'Retried successfully', className: 'retry', icon: RotateCcw },
}

export function RecentActivity({ items }: RecentActivityProps) {
  return (
    <Card title="Recent activity" description="The latest updates from your AI workflows." className="overview-section-card">
      <ol className="overview-activity-list">
        {items.map((item) => {
          const appearance = activityAppearance[item.kind]
          const Icon = appearance.icon
          return (
            <li className="overview-activity" key={item.id}>
              <span className={`overview-activity__icon overview-activity__icon--${appearance.className}`} aria-hidden="true"><Icon size={16} /></span>
              <div className="overview-activity__body">
                <p>{item.description}</p>
                <span>{item.workflowName}</span>
              </div>
              <div className="overview-activity__meta"><span className={`overview-activity__status overview-activity__status--${appearance.className}`}><Activity size={12} aria-hidden="true" />{appearance.label}</span><span>{item.timestamp}</span></div>
            </li>
          )
        })}
      </ol>
    </Card>
  )
}
