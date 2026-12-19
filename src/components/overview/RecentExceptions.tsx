import { ArrowRight, Clock3 } from 'lucide-react'
import { Link } from 'react-router'
import { Badge, Card } from '../ui'
import type { ExceptionSeverity, OverviewException } from '../../types/overview'

interface RecentExceptionsProps {
  exceptions: OverviewException[]
}

const severityVariant: Record<ExceptionSeverity, 'neutral' | 'warning' | 'error'> = {
  Low: 'neutral',
  Medium: 'warning',
  High: 'error',
}

export function RecentExceptions({ exceptions }: RecentExceptionsProps) {
  return (
    <Card className="overview-section-card overview-exceptions">
      <div className="overview-section-heading">
        <div><h2>Exceptions requiring attention</h2><p>Items awaiting a human review.</p></div>
        <Badge variant="warning">{exceptions.length} shown</Badge>
      </div>
      <ul className="overview-exceptions__list">
        {exceptions.map((exception) => (
          <li key={exception.id} className="overview-exception">
            <div className="overview-exception__top"><h3>{exception.title}</h3><Badge variant={severityVariant[exception.severity]}>{exception.severity}</Badge></div>
            <p className="overview-exception__workflow">{exception.workflowName}</p>
            <div className="overview-exception__meta"><span><Clock3 size={13} aria-hidden="true" />{exception.detectedAt}</span><Badge variant="info">{exception.reviewStatus}</Badge></div>
          </li>
        ))}
      </ul>
      <Link to="/exceptions" className="overview-view-all">Open Exceptions <ArrowRight size={15} aria-hidden="true" /></Link>
    </Card>
  )
}
