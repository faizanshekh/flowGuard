import { ArrowLeft, Clock3, FileText, Workflow } from 'lucide-react'
import { Link, useParams } from 'react-router'
import { Badge, Card, EmptyState, PageHeader } from '../components/ui'
import { exceptionRecords } from '../data/exceptions'

const severityVariant = { Critical: 'error', High: 'error', Medium: 'warning', Low: 'neutral' } as const
const statusVariant = { Open: 'info', 'In Review': 'warning', Resolved: 'success', Rejected: 'neutral' } as const

export function ExceptionDetailsPage() {
  const { exceptionId } = useParams<{ exceptionId: string }>()
  const record = exceptionRecords.find((item) => item.id === exceptionId)

  if (!record) return <section className="exception-detail-page">
    <PageHeader title="Exception not found" breadcrumbs={[{ label: 'Workspace', href: '/' }, { label: 'Exceptions', href: '/exceptions' }, { label: 'Not found' }]} />
    <div className="ui-card"><EmptyState icon={<FileText size={20} />} title="We couldn't find that exception" description={`No exception with ID ${exceptionId ?? 'unknown'} exists in this mock dataset.`} action={<Link className="ui-button ui-button--outline ui-button--sm" to="/exceptions"><ArrowLeft size={14} /> Back to Exceptions</Link>} /></div>
  </section>

  return <section className="exception-detail-page">
    <PageHeader title={record.title} description={`Exception ${record.id}`} breadcrumbs={[{ label: 'Workspace', href: '/' }, { label: 'Exceptions', href: '/exceptions' }, { label: record.id }]} actions={<Link className="ui-button ui-button--outline" to="/exceptions"><ArrowLeft size={15} /> Back to Exceptions</Link>} />
    <Card title="Problem details" description="What happened and which workflow it affected. This is sample data." className="exception-detail-card">
      <div className="exception-detail__badges"><Badge variant={severityVariant[record.severity]}>{record.severity === 'Critical' ? 'Critical • Urgent' : record.severity}</Badge><Badge variant={statusVariant[record.status]}>{record.status}</Badge></div>
      <dl className="exception-detail__grid">
        <div><dt><Workflow size={15} />Workflow</dt><dd>{record.workflowName}</dd></div>
        <div><dt>Assigned reviewer</dt><dd>{record.assignedReviewer ?? 'Unassigned'}</dd></div>
        <div><dt><Clock3 size={15} />Detected</dt><dd><time dateTime={record.detectedAt}>{new Date(record.detectedAt).toLocaleString()}</time></dd></div>
        <div><dt>Execution</dt><dd>{record.executionId}</dd></div>
        <div><dt>AI confidence</dt><dd>{Math.round(record.confidenceScore * 100)}%</dd></div>
      </dl>
      <div className="exception-detail__description"><h2>Description</h2><p>{record.description}</p></div>
      <p className="exception-detail__note">Confidence is contextual information for review; a lower score does not by itself mean the output is incorrect.</p>
    </Card>
  </section>
}
