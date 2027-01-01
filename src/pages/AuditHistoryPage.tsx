import { useCallback, useState } from 'react'
import { ClipboardList, Search, X } from 'lucide-react'
import { Link } from 'react-router'
import { getAuditEvents, getWorkflows } from '../api/client'
import type { ApiAuditEvent, ApiAuditEventType, ApiWorkflow } from '../api/types'
import { ApiDataState } from '../components/ui/ApiDataState'
import { Badge, Button, Card, EmptyState, Input, PageHeader, Select } from '../components/ui'
import { useApiData } from '../hooks/useApiData'

const eventTypeOptions = [
  { value: 'All', label: 'All review decisions' },
  { value: 'ReviewApproved', label: 'Approved reviews' },
  { value: 'ReviewRejected', label: 'Rejected reviews' },
]
const sortFieldOptions = [
  { value: 'createdAt', label: 'Event time' },
  { value: 'exceptionId', label: 'Exception ID' },
  { value: 'eventType', label: 'Event type' },
]

function formatEventTime(value: string) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))
}

function AuditEvent({ event }: { event: ApiAuditEvent }) {
  const isApproved = event.decision === 'Approved'
  const description = isApproved
    ? `Review approved. Status changed from ${event.previousStatus} to ${event.resultingStatus}.`
    : `Review rejected. Status changed from ${event.previousStatus} to ${event.resultingStatus}.`

  return <li>
    <div>
      <strong>{event.exception.title}</strong>
      <span>
        <Link to={`/exceptions/${event.exception.id}`}>{event.exception.id}</Link>
        {' · '}{event.workflow.name}
        {' · '}Execution <Link to={`/executions/${event.execution.id}`}>{event.execution.id}</Link>
        {' · '}{event.reviewerName}
        {' · '}<time dateTime={event.createdAt}>{formatEventTime(event.createdAt)}</time>
      </span>
      <p className="audit-event-description">{description}</p>
      {event.reviewerNotes && <p className="audit-event-detail"><strong>Reviewer notes:</strong> {event.reviewerNotes}</p>}
      {event.correctedResponse && <details className="audit-event-detail">
        <summary>Corrected response</summary>
        <p>{event.correctedResponse}</p>
      </details>}
    </div>
    <Badge variant={isApproved ? 'success' : 'neutral'}>{event.decision}</Badge>
    <Link to={`/exceptions/${event.exception.id}`}>Open exception</Link>
  </li>
}

function AuditPagination({
  page,
  pageSize,
  total,
  totalPages,
  onPageChange,
  onPageSizeChange,
}: {
  page: number
  pageSize: number
  total: number
  totalPages: number
  onPageChange: (page: number) => void
  onPageSizeChange: (pageSize: number) => void
}) {
  const pageCount = Math.max(1, totalPages)
  const firstRecord = total === 0 ? 0 : (page - 1) * pageSize + 1
  const lastRecord = Math.min(page * pageSize, total)

  return <div className="exception-pagination">
    <p>Showing <strong>{firstRecord}–{lastRecord}</strong> of <strong>{total}</strong> events</p>
    <div className="exception-pagination__controls">
      <label>Rows per page <select value={pageSize} onChange={(event) => onPageSizeChange(Number(event.target.value))}>
        <option value={10}>10</option><option value={20}>20</option><option value={50}>50</option>
      </select></label>
      <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>Previous</Button>
      <span aria-live="polite">Page {page} of {pageCount}</span>
      <Button size="sm" variant="outline" disabled={page >= pageCount} onClick={() => onPageChange(page + 1)}>Next</Button>
    </div>
  </div>
}

export function AuditHistoryPage() {
  const [search, setSearch] = useState('')
  const [eventType, setEventType] = useState<'All' | ApiAuditEventType>('All')
  const [exception, setException] = useState('')
  const [workflow, setWorkflow] = useState('All')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [sortBy, setSortBy] = useState('createdAt')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  const loadPage = useCallback(async (signal: AbortSignal) => {
    const [pageData, workflows] = await Promise.all([
      getAuditEvents({
        search,
        eventType: eventType === 'All' ? undefined : eventType,
        exception: exception.trim() || undefined,
        workflow: workflow === 'All' ? undefined : workflow,
        from: from || undefined,
        to: to || undefined,
        sortBy,
        sortOrder,
        page,
        pageSize,
      }, signal),
      getWorkflows({ pageSize: 100 }, signal),
    ])

    return { pageData, workflows: workflows.data }
  }, [eventType, exception, from, page, pageSize, search, sortBy, sortOrder, to, workflow])
  const request = useApiData(loadPage)
  const result = request.status === 'success' ? request.data : null
  const events = result?.pageData.data ?? []
  const pagination = result?.pageData.pagination

  const clearFilters = () => {
    setSearch('')
    setEventType('All')
    setException('')
    setWorkflow('All')
    setFrom('')
    setTo('')
    setSortBy('createdAt')
    setSortOrder('desc')
    setPage(1)
  }
  const hasFilters = search !== '' || eventType !== 'All' || exception !== ''
    || workflow !== 'All' || from !== '' || to !== ''

  return <section className="audit-page">
    <PageHeader
      title="Audit History"
      description="See the review decisions saved for exceptions in this workspace."
      breadcrumbs={[{ label: 'Workspace', href: '/' }, { label: 'Audit History' }]}
    />

    <Card className="audit-filter-card">
      <div className="audit-filters" aria-label="Search and filter audit history">
        <Input label="Search audit history" placeholder="Search exception, workflow, reviewer or notes" value={search} onChange={(event) => { setSearch(event.target.value); setPage(1) }} />
        <Select label="Event type" options={eventTypeOptions} value={eventType} onChange={(event) => { setEventType(event.target.value as 'All' | ApiAuditEventType); setPage(1) }} />
        <Input label="Exception ID" placeholder="For example, EX-2048" value={exception} onChange={(event) => { setException(event.target.value); setPage(1) }} />
        <Select label="Workflow" options={[{ value: 'All', label: 'All workflows' }, ...(result?.workflows ?? []).map((item: ApiWorkflow) => ({ value: item.id, label: item.name }))]} value={workflow} onChange={(event) => { setWorkflow(event.target.value); setPage(1) }} />
        <Input label="From date (UTC)" type="date" value={from} max={to || undefined} onChange={(event) => { setFrom(event.target.value); setPage(1) }} />
        <Input label="To date (UTC)" type="date" value={to} min={from || undefined} onChange={(event) => { setTo(event.target.value); setPage(1) }} />
        <Select label="Sort by" options={sortFieldOptions} value={sortBy} onChange={(event) => { setSortBy(event.target.value); setPage(1) }} />
        <Select label="Order" options={[{ value: 'desc', label: 'Descending' }, { value: 'asc', label: 'Ascending' }]} value={sortOrder} onChange={(event) => { setSortOrder(event.target.value as 'asc' | 'desc'); setPage(1) }} />
      </div>
      {hasFilters && <div className="audit-filter-actions">
        <Button variant="ghost" size="sm" leadingIcon={<X size={14} />} onClick={clearFilters}>Clear filters</Button>
      </div>}
    </Card>

    {request.status !== 'success'
      ? <ApiDataState state={request} loadingLabel="Loading audit history from the backend…" />
      : events.length > 0
        ? <Card className="audit-card">
            <p className="audit-result-count">{pagination?.total ?? 0} matching audit events · Saved in the development workspace.</p>
            <ol className="audit-list">{events.map((event) => <AuditEvent key={event.id} event={event} />)}</ol>
            <AuditPagination
              page={pagination?.page ?? page}
              pageSize={pageSize}
              total={pagination?.total ?? 0}
              totalPages={pagination?.totalPages ?? 0}
              onPageChange={setPage}
              onPageSizeChange={(value) => { setPageSize(value); setPage(1) }}
            />
          </Card>
        : <Card className="audit-card">
            <EmptyState
              icon={<ClipboardList size={20} />}
              title="No audit events found"
              description="New review decisions saved after audit history was added appear here. Older decisions were not backfilled."
              action={hasFilters
                ? <Button variant="outline" size="sm" onClick={clearFilters} leadingIcon={<Search size={14} />}>Clear filters</Button>
                : undefined}
            />
          </Card>}
  </section>
}
