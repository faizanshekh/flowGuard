import { useState } from 'react'
import { AlertOctagon, CheckCheck, CircleUserRound, Inbox } from 'lucide-react'
import { Card } from '../ui'
import type { ExceptionRecord, ExceptionStatus } from '../../types/exceptions'

interface ExceptionSummaryCardsProps {
  records: ExceptionRecord[]
  metrics?: {
    open: number
    critical: number
    unassigned: number
    resolvedToday: number
  }
}

const openStatuses = new Set<ExceptionStatus>(['Open', 'In Review'])

export function ExceptionSummaryCards({ records, metrics: summaryMetrics }: ExceptionSummaryCardsProps) {
  const [today] = useState(() => new Date().toDateString())
  const metrics = [
    { label: 'Open exceptions', value: summaryMetrics?.open ?? records.filter((record) => openStatuses.has(record.status)).length, detail: 'Open or currently in review', icon: Inbox, tone: 'brand' },
    { label: 'Critical exceptions', value: summaryMetrics?.critical ?? records.filter((record) => record.severity === 'Critical' && openStatuses.has(record.status)).length, detail: 'Require prompt attention', icon: AlertOctagon, tone: 'error' },
    { label: 'Unassigned exceptions', value: summaryMetrics?.unassigned ?? records.filter((record) => openStatuses.has(record.status) && !record.assignedReviewer).length, detail: 'Open items without a reviewer', icon: CircleUserRound, tone: 'warning' },
    { label: 'Resolved today', value: summaryMetrics?.resolvedToday ?? records.filter((record) => record.status === 'Resolved' && record.resolvedAt && new Date(record.resolvedAt).toDateString() === today).length, detail: 'Resolved since local midnight', icon: CheckCheck, tone: 'success' },
  ] as const

  return <section className="exception-summary" aria-label="Exception summary">
    {metrics.map(({ label, value, detail, icon: Icon, tone }) => <Card key={label} className={`exception-summary__card exception-summary__card--${tone}`}>
      <div className="exception-summary__top"><span>{label}</span><Icon size={17} aria-hidden="true" /></div>
      <strong>{value}</strong>
      <p>{detail}</p>
    </Card>)}
  </section>
}
