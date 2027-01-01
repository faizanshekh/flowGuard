import { useCallback, useState } from 'react'
import { ArrowDown, ArrowUp, ArrowUpDown, CircleCheck, CircleX, Eye, Search, TriangleAlert } from 'lucide-react'
import { Link } from 'react-router'
import { Badge, Button, Card, EmptyState, Input, PageHeader, Select } from '../components/ui'
import { ApiDataState } from '../components/ui/ApiDataState'
import { getExecutions, getWorkflows } from '../api/client'
import { useApiData } from '../hooks/useApiData'
import type { ApiWorkflow } from '../api/types'
import type { ExecutionSortField, ExecutionStatus, SortDirection } from '../types/executions'

const statusVariant = { Successful: 'success', Failed: 'error', 'Needs review': 'warning', Running: 'info' } as const
const statusOptions = ['All', 'Successful', 'Failed', 'Needs review', 'Running'].map((status) => ({ value: status, label: status === 'All' ? 'All statuses' : status }))
const sortLabels: Record<ExecutionSortField, string> = { startedAt: 'Started', durationMs: 'Duration' }

function formatDuration(value: number | null) {
  if (value === null) return 'In progress'
  if (value < 1000) return `${value} ms`
  return `${(value / 1000).toFixed(1)} sec`
}

function formatStartedAt(value: string) {
  return new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(value))
}

export function ExecutionHistoryPage() {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<'All' | ExecutionStatus>('All')
  const [workflow, setWorkflow] = useState('All')
  const [sortField, setSortField] = useState<ExecutionSortField>('startedAt')
  const [sortDirection, setSortDirection] = useState<SortDirection>('descending')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  const loadPage = useCallback(async (signal: AbortSignal) => {
    const [pageData, workflows, allExecutions, successful, failed, needsReview] = await Promise.all([
      getExecutions({
        search,
        status: status === 'All' ? undefined : status,
        workflow: workflow === 'All' ? undefined : workflow,
        sortBy: sortField,
        sortOrder: sortDirection === 'ascending' ? 'asc' : 'desc',
        page,
        pageSize,
      }, signal),
      getWorkflows({ pageSize: 100 }, signal),
      getExecutions({ pageSize: 1 }, signal),
      getExecutions({ status: 'Successful', pageSize: 1 }, signal),
      getExecutions({ status: 'Failed', pageSize: 1 }, signal),
      getExecutions({ status: 'Needs review', pageSize: 1 }, signal),
    ])
    return {
      pageData,
      workflows: workflows.data,
      summary: {
        total: allExecutions.pagination.total,
        successful: successful.pagination.total,
        failed: failed.pagination.total,
        needsReview: needsReview.pagination.total,
      },
    }
  }, [page, pageSize, search, sortDirection, sortField, status, workflow])
  const request = useApiData(loadPage)
  const result = request.status === 'success' ? request.data : null
  const visible = result?.pageData.data ?? []
  const pagination = result?.pageData.pagination

  const updateSearch = (value: string) => { setSearch(value); setPage(1) }
  const updateStatus = (value: string) => { setStatus(value as 'All' | ExecutionStatus); setPage(1) }
  const updateWorkflow = (value: string) => { setWorkflow(value); setPage(1) }
  const changeSort = (field: ExecutionSortField) => {
    if (field === sortField) setSortDirection((current) => current === 'ascending' ? 'descending' : 'ascending')
    else { setSortField(field); setSortDirection('descending') }
    setPage(1)
  }
  const clearFilters = () => { setSearch(''); setStatus('All'); setWorkflow('All'); setPage(1) }

  return <section className="execution-page">
    <PageHeader title="Executions" description="Review how your AI workflows have handled recent tasks." breadcrumbs={[{ label: 'Workspace', href: '/' }, { label: 'Executions' }]} />
    <p className="execution-sample-note">Read-only backend records · No workflows are running from this page.</p>

    <div className="execution-filters">
      <Input label="Search executions" placeholder="Search workflow or execution ID" value={search} onChange={(event) => updateSearch(event.target.value)} />
      <Select label="Status" options={statusOptions} value={status} onChange={(event) => updateStatus(event.target.value)} />
      <Select label="Workflow" options={[{ value: 'All', label: 'All workflows' }, ...(result?.workflows ?? []).map((item: ApiWorkflow) => ({ value: item.id, label: item.name }))]} value={workflow} onChange={(event) => updateWorkflow(event.target.value)} />
      {(search || status !== 'All' || workflow !== 'All') && <Button variant="ghost" onClick={clearFilters}>Clear filters</Button>}
    </div>

    {result && <section className="execution-summary" aria-label="Execution summary">
      <SummaryCard label="Total executions" value={result.summary.total} detail="Across the development workspace" icon={<Search size={17} />} tone="brand" />
      <SummaryCard label="Successful" value={result.summary.successful} detail="Finished without an issue" icon={<CircleCheck size={17} />} tone="success" />
      <SummaryCard label="Failed" value={result.summary.failed} detail="Stopped before completion" icon={<CircleX size={17} />} tone="error" />
      <SummaryCard label="Needs review" value={result.summary.needsReview} detail="Created a related exception" icon={<TriangleAlert size={17} />} tone="warning" />
    </section>}

    {request.status !== 'success' ? <ApiDataState state={request} loadingLabel="Loading executions from the backend…" /> : visible.length ? <>
      <div className="execution-table-wrap rounded-fg-lg border border-fg-border bg-white shadow-fg-sm">
        <table className="execution-table">
          <caption className="execution-sr-only">Workflow executions matching the selected search and filters</caption>
          <thead><tr>
            <th scope="col">Execution</th><th scope="col">Workflow</th><th scope="col">Status</th>
            <th scope="col"><SortButton field="startedAt" active={sortField === 'startedAt'} direction={sortDirection} onSort={changeSort} /></th>
            <th scope="col"><SortButton field="durationMs" active={sortField === 'durationMs'} direction={sortDirection} onSort={changeSort} /></th>
            <th scope="col">Steps</th><th scope="col">Related exception</th><th scope="col"><span className="execution-sr-only">Action</span></th>
          </tr></thead>
          <tbody>{visible.map((record) => <tr key={record.id}>
            <td><Link className="execution-id-link" title={record.id} to={`/executions/${record.id}`}>{record.id}</Link></td>
            <td><span className="execution-workflow-name" title={record.workflowName}>{record.workflowName}</span></td>
            <td><Badge variant={statusVariant[record.status]}>{record.status}</Badge></td>
            <td><time dateTime={record.startedAt}>{formatStartedAt(record.startedAt)}</time></td>
            <td>{formatDuration(record.durationMs)}</td>
            <td>{record.stepCount}</td>
            <td>{record.relatedExceptionId ? <Link className="execution-exception-link" title={`Open exception ${record.relatedExceptionId}`} to={`/exceptions/${record.relatedExceptionId}`}>{record.relatedExceptionId}</Link> : '—'}</td>
            <td><Link className="execution-view-link" to={`/executions/${record.id}`} aria-label={`View execution ${record.id}`}><Eye size={15} />Details</Link></td>
          </tr>)}</tbody>
        </table>
      </div>
      <div className="execution-mobile-list">{visible.map((record) => <article className="execution-mobile-card" key={record.id}>
        <div className="execution-mobile-card__heading"><div><Link className="execution-id-link" to={`/executions/${record.id}`}>{record.id}</Link><h2>{record.workflowName}</h2></div><Badge variant={statusVariant[record.status]}>{record.status}</Badge></div>
        <p>{record.summary}</p>
        <dl><div><dt>Started</dt><dd><time dateTime={record.startedAt}>{formatStartedAt(record.startedAt)}</time></dd></div><div><dt>Duration</dt><dd>{formatDuration(record.durationMs)}</dd></div><div><dt>Steps</dt><dd>{record.stepCount}</dd></div></dl>
        {record.relatedExceptionId && <Link className="execution-exception-link" to={`/exceptions/${record.relatedExceptionId}`}>Exception {record.relatedExceptionId}</Link>}
        <Link className="execution-mobile-card__action" to={`/executions/${record.id}`}>View execution <Eye size={14} /></Link>
      </article>)}</div>
      <Pagination page={pagination?.page ?? page} pageSize={pageSize} total={pagination?.total ?? 0} totalPages={pagination?.totalPages ?? 1} onPageChange={setPage} onPageSizeChange={(size) => { setPageSize(size); setPage(1) }} />
    </> : <div className="min-w-0 overflow-hidden rounded-fg-lg border border-fg-border bg-white shadow-fg-sm"><EmptyState icon={<Search size={20} />} title="No executions found" description="Try a different search or clear your filters." action={<Button variant="outline" size="sm" onClick={clearFilters}>Clear filters</Button>} /></div>}
  </section>
}

function SummaryCard({ label, value, detail, icon, tone }: { label: string; value: number; detail: string; icon: React.ReactNode; tone: 'brand' | 'success' | 'error' | 'warning' }) {
  return <Card className={`execution-summary__card execution-summary__card--${tone}`}>
    <div className="execution-summary__top"><span>{label}</span>{icon}</div>
    <strong>{value}</strong><p>{detail}</p>
  </Card>
}

function SortButton({ field, active, direction, onSort }: { field: ExecutionSortField; active: boolean; direction: SortDirection; onSort: (field: ExecutionSortField) => void }) {
  const Icon = active ? direction === 'ascending' ? ArrowUp : ArrowDown : ArrowUpDown
  return <button className="execution-sort" type="button" onClick={() => onSort(field)} aria-label={`Sort by ${sortLabels[field]}${active ? `, currently ${direction}` : ''}`}><span>{sortLabels[field]}</span><Icon size={13} aria-hidden="true" /></button>
}

function Pagination({ page, pageSize, total, totalPages, onPageChange, onPageSizeChange }: { page: number; pageSize: number; total: number; totalPages: number; onPageChange: (page: number) => void; onPageSizeChange: (size: number) => void }) {
  const pages = Math.max(1, totalPages)
  const start = total === 0 ? 0 : (page - 1) * pageSize + 1
  const end = Math.min(page * pageSize, total)
  return <div className="exception-pagination">
    <p>Showing <strong>{start}–{end}</strong> of <strong>{total}</strong></p>
    <div className="exception-pagination__controls"><label>Rows per page <select value={pageSize} onChange={(event) => onPageSizeChange(Number(event.target.value))}><option value={10}>10</option><option value={20}>20</option><option value={50}>50</option></select></label>
      <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>Previous</Button><span aria-live="polite">Page {page} of {pages}</span><Button size="sm" variant="outline" disabled={page >= pages} onClick={() => onPageChange(page + 1)}>Next</Button>
    </div>
  </div>
}
