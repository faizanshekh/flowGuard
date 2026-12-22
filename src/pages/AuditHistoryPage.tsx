import { ClipboardList } from 'lucide-react'
import { Link } from 'react-router'
import { Badge, Card, EmptyState, PageHeader } from '../components/ui'
import { useReviews } from '../context/useReviews'
import { exceptionRecords } from '../data/exceptions'

export function AuditHistoryPage() {
  const { reviews } = useReviews()
  const entries = Object.values(reviews).sort((a, b) => b.reviewedAt.localeCompare(a.reviewedAt))

  return <section className="audit-page">
    <PageHeader title="Audit History" description="See the review decisions made during this session." breadcrumbs={[{ label: 'Workspace', href: '/' }, { label: 'Audit History' }]} />
    <Card className="audit-card">
      {entries.length === 0 ? <EmptyState icon={<ClipboardList size={20} />} title="No review decisions yet" description="Approved or rejected exceptions will appear here." /> : <ol className="audit-list">
        {entries.map((entry) => <li key={entry.exceptionId}>
          <div><strong>{exceptionRecords.find((record) => record.id === entry.exceptionId)?.title ?? entry.exceptionId}</strong><span>{entry.exceptionId} · {entry.reviewerName} · <time dateTime={entry.reviewedAt}>{new Date(entry.reviewedAt).toLocaleString()}</time></span></div>
          <Badge variant={entry.decision === 'Approved' ? 'success' : 'neutral'}>{entry.decision}</Badge>
          <Link to={`/exceptions/${entry.exceptionId}`}>View review</Link>
        </li>)}
      </ol>}
    </Card>
  </section>
}
