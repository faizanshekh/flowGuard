import { useCallback } from 'react'
import { ArrowLeft, CircleCheck, CircleDashed, CircleX, Clock3, FileText, Workflow } from 'lucide-react'
import { Link, useParams } from 'react-router'
import { Badge, Card, EmptyState, PageHeader } from '../components/ui'
import { ApiDataState } from '../components/ui/ApiDataState'
import { getExecution } from '../api/client'
import { useReviews } from '../context/useReviews'
import { useApiData } from '../hooks/useApiData'
import type { ExecutionStepStatus } from '../types/executions'

const statusVariant = { Successful: 'success', Failed: 'error', 'Needs review': 'warning', Running: 'info' } as const
const stepVariant: Record<ExecutionStepStatus, 'success' | 'error' | 'warning' | 'info' | 'neutral'> = { Successful: 'success', Failed: 'error', 'Needs review': 'warning', Running: 'info', Skipped: 'neutral' }

function formatDuration(value: number | null) {
  if (value === null) return 'In progress'
  return value < 1000 ? `${value} ms` : `${(value / 1000).toFixed(1)} seconds`
}

export function ExecutionDetailsPage() {
  const { executionId } = useParams<{ executionId: string }>()
  const loadExecution = useCallback((signal: AbortSignal) => getExecution(executionId ?? '', signal), [executionId])
  const request = useApiData(loadExecution)
  const { reviews } = useReviews()
  const record = request.status === 'success' ? request.data : null

  if (request.status === 'loading' || request.status === 'error' && request.httpStatus !== 404) return <section className="execution-detail-page">
    <PageHeader title={executionId ?? 'Execution'} breadcrumbs={[{ label: 'Workspace', href: '/' }, { label: 'Executions', href: '/executions' }, { label: executionId ?? 'Details' }]} />
    <ApiDataState state={request} loadingLabel="Loading execution from the backend…" />
  </section>

  if (request.status === 'error' || !record) return <section className="execution-detail-page">
    <PageHeader title="Execution not found" breadcrumbs={[{ label: 'Workspace', href: '/' }, { label: 'Executions', href: '/executions' }, { label: 'Not found' }]} />
    <div className="min-w-0 overflow-hidden rounded-fg-lg border border-fg-border bg-white shadow-fg-sm"><EmptyState icon={<FileText size={20} />} title="We couldn't find that execution" description={`No execution with ID ${executionId ?? 'unknown'} exists in the development workspace.`} action={<Link className="inline-flex min-h-8 items-center justify-center gap-2 rounded-fg-md border border-fg-border-strong bg-white px-2.5 text-xs font-semibold text-fg-primary hover:bg-fg-surface-muted" to="/executions"><ArrowLeft size={14} /> Back to Executions</Link>} /></div>
  </section>

  const exception = record.relatedException
  const review = exception ? reviews[exception.id] : undefined
  const exceptionStatus = review ? review.decision === 'Approved' ? 'Resolved' : 'Rejected' : exception?.status

  return <section className="execution-detail-page">
    <PageHeader title={record.id} description={record.workflowName} breadcrumbs={[{ label: 'Workspace', href: '/' }, { label: 'Executions', href: '/executions' }, { label: `${record.id} · ${record.workflowName}` }]} actions={<Link className="inline-flex min-h-[38px] items-center justify-center gap-2 rounded-fg-md border border-fg-border-strong bg-white px-3.5 text-[13px] font-semibold text-fg-primary hover:bg-fg-surface-muted" to="/executions"><ArrowLeft size={15} /> Back to Executions</Link>} />
    <div className="execution-detail__badges"><Badge variant={statusVariant[record.status]}>{record.status}</Badge><span><Workflow size={14} aria-hidden="true" />{record.workflowName}</span></div>

    <section className="execution-detail__summary" aria-label="Execution details">
      <Card><div className="execution-detail__metric"><span>Started</span><strong><time dateTime={record.startedAt}>{new Date(record.startedAt).toLocaleString()}</time></strong></div></Card>
      <Card><div className="execution-detail__metric"><span>Completed</span><strong>{record.completedAt ? <time dateTime={record.completedAt}>{new Date(record.completedAt).toLocaleString()}</time> : 'Still running'}</strong></div></Card>
      <Card><div className="execution-detail__metric"><span>Duration</span><strong>{formatDuration(record.durationMs)}</strong></div></Card>
      <Card><div className="execution-detail__metric"><span>Steps</span><strong>{record.stepCount}</strong></div></Card>
    </section>

    <div className="execution-detail__layout">
      <Card title="Execution steps" description="These steps are read-only records from the development workspace.">
        <ol className="execution-timeline">
          {record.steps.map((step, index) => <li className={`execution-timeline__step execution-timeline__step--${step.status.toLowerCase().replaceAll(' ', '-')}`} key={step.id}>
            <div className="execution-timeline__marker" aria-hidden="true">{step.status === 'Successful' ? <CircleCheck size={17} /> : step.status === 'Failed' ? <CircleX size={17} /> : step.status === 'Running' ? <CircleDashed size={17} /> : <Clock3 size={17} />}</div>
            <div className="execution-timeline__body">
              <div className="execution-timeline__heading"><div><span>Step {index + 1}</span><h2>{step.name}</h2></div><Badge variant={stepVariant[step.status]}>{step.status}</Badge></div>
              <p>{step.description}</p>
              <div className="execution-timeline__foot"><span>Duration: {formatDuration(step.durationMs)}</span>{step.output && <p>{step.output}</p>}</div>
            </div>
          </li>)}
        </ol>
      </Card>

      <aside className="execution-detail__aside">
        <Card title={record.status === 'Failed' ? 'What went wrong' : record.status === 'Needs review' ? 'Why this needs review' : 'Execution summary'}>
          <p className={`execution-detail__summary-copy${record.status === 'Failed' ? ' execution-detail__summary-copy--error' : ''}`}>{record.summary}</p>
          {exception && <div className="execution-related-exception">
            <span>Related exception</span>
            <Link to={`/exceptions/${exception.id}`}><strong>{exception.title}</strong><span>{exception.id} · {exceptionStatus}</span></Link>
          </div>}
          {!exception && <p className="execution-detail__no-exception">No exception was created for this execution.</p>}
        </Card>
        <p className="execution-detail__sample-note">Viewing an execution does not start or change a workflow.</p>
      </aside>
    </div>
  </section>
}
