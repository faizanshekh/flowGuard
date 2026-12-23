import { Card } from '../ui'
import type { AnalyticsSnapshot } from '../../types/analytics'
import type { ExceptionSeverity, ExceptionStatus } from '../../types/exceptions'

const severityOrder: ExceptionSeverity[] = ['Critical', 'High', 'Medium', 'Low']
const statusOrder: ExceptionStatus[] = ['Open', 'In Review', 'Resolved', 'Rejected']

function CountRows<T extends string>({ title, values, order, tone }: { title: string; values: Record<T, number>; order: T[]; tone: 'severity' | 'status' }) {
  const total = order.reduce((sum, key) => sum + values[key], 0)
  const colors = tone === 'severity'
    ? ['bg-fg-error', 'bg-[#d46b44]', 'bg-fg-warning', 'bg-fg-success']
    : ['bg-fg-warning', 'bg-fg-info', 'bg-fg-success', 'bg-fg-secondary']
  return <section>
    <h3 className="m-0 text-xs font-semibold text-fg-primary">{title}</h3>
    {total === 0 ? <p className="mb-0 mt-3 text-xs text-fg-muted">No exceptions in this period.</p> : <ul className="mt-3 grid list-none gap-3 p-0">
      {order.map((key, index) => <li className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 text-xs" key={key}>
        <span className="min-w-0 text-fg-secondary">{key}</span><span className="font-medium text-fg-primary">{values[key]}</span>
        <span className="col-span-2 h-1.5 overflow-hidden rounded-full bg-fg-surface-muted"><span className={`block h-full rounded-full ${colors[index]}`} style={{ width: `${total ? (values[key] / total) * 100 : 0}%` }} /></span>
      </li>)}
    </ul>}
  </section>
}

export function ExceptionInsights({ data }: { data: AnalyticsSnapshot }) {
  return <Card title="Exception insights" description="Severity and current queue status, alongside review decisions recorded in this session.">
    <div className="grid gap-6 sm:grid-cols-2">
      <CountRows title="By severity" values={data.exceptionsBySeverity} order={severityOrder} tone="severity" />
      <CountRows title="By status" values={data.exceptionsByStatus} order={statusOrder} tone="status" />
    </div>
    <div className="mt-5 grid grid-cols-2 gap-3 border-t border-fg-border pt-4 sm:grid-cols-4">
      <div><p className="m-0 text-[11px] text-fg-muted">Waiting for review</p><p className="mb-0 mt-1 text-lg font-semibold text-fg-warning">{data.pendingExceptions}</p></div>
      <div><p className="m-0 text-[11px] text-fg-muted">Reviewed</p><p className="mb-0 mt-1 text-lg font-semibold text-fg-primary">{data.reviewedExceptions}</p></div>
      <div><p className="m-0 text-[11px] text-fg-muted">Approved</p><p className="mb-0 mt-1 text-lg font-semibold text-fg-success">{data.approvedReviews}</p></div>
      <div><p className="m-0 text-[11px] text-fg-muted">Rejected</p><p className="mb-0 mt-1 text-lg font-semibold text-fg-error">{data.rejectedReviews}</p></div>
    </div>
  </Card>
}
