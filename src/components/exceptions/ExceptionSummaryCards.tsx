import { AlertOctagon, CheckCheck, CircleUserRound, Inbox } from 'lucide-react'
import { Card } from '../ui'
import type { ExceptionRecord } from '../../types/exceptions'

interface ExceptionSummaryCardsProps {
  records: ExceptionRecord[]
}

const openStatuses = new Set(['Open', 'In Review'])

export function ExceptionSummaryCards({ records }: ExceptionSummaryCardsProps) {
  const today = records[0]?.detectedAt.slice(0, 10)
  const metrics = [
    { label: 'Open exceptions', value: records.filter((record) => openStatuses.has(record.status)).length, detail: 'Open or currently in review', icon: Inbox, tone: 'brand' },
    { label: 'Critical exceptions', value: records.filter((record) => record.severity === 'Critical' && openStatuses.has(record.status)).length, detail: 'Require prompt attention', icon: AlertOctagon, tone: 'error' },
    { label: 'Unassigned exceptions', value: records.filter((record) => openStatuses.has(record.status) && !record.assignedReviewer).length, detail: 'Open items without a reviewer', icon: CircleUserRound, tone: 'warning' },
    { label: 'Resolved today', value: records.filter((record) => record.status === 'Resolved' && record.resolvedAt?.slice(0, 10) === today).length, detail: 'Resolved since local midnight', icon: CheckCheck, tone: 'success' },
  ] as const

  return <section className="exception-summary" aria-label="Exception summary">
    {metrics.map(({ label, value, detail, icon: Icon, tone }) => <Card key={label} className={`exception-summary__card exception-summary__card--${tone}`}>
      <div className="exception-summary__top"><span>{label}</span><Icon size={17} aria-hidden="true" /></div>
      <strong>{value}</strong>
      <p>{detail}</p>
    </Card>)}
  </section>
}
