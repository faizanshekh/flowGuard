import { useCallback, useMemo, useState } from 'react'
import { AlertCircle, ListFilter } from 'lucide-react'
import { Button, EmptyState, PageHeader } from '../components/ui'
import { ApiDataState } from '../components/ui/ApiDataState'
import { getExceptions, getWorkflows } from '../api/client'
import { ExceptionFilters } from '../components/exceptions/ExceptionFilters'
import { ExceptionSummaryCards } from '../components/exceptions/ExceptionSummaryCards'
import { ExceptionTable, Pagination } from '../components/exceptions/ExceptionTable'
import { useReviews } from '../context/useReviews'
import { useSettings } from '../context/useSettings'
import { useApiData } from '../hooks/useApiData'
import type { ApiException } from '../api/types'
import type { ExceptionFiltersState, ExceptionSortField, SortDirection } from '../types/exceptions'

const initialFilters: ExceptionFiltersState = { search: '', status: 'All', severity: 'All', workflow: 'All', assignment: 'All' }
const openStatuses = 'Open,In Review'

export function ExceptionsPage() {
  const { reviews } = useReviews()
  const { settings } = useSettings()
  const [filters, setFilters] = useState<ExceptionFiltersState>(initialFilters)
  const [sortField, setSortField] = useState<ExceptionSortField>('detectedAt')
  const [sortDirection, setSortDirection] = useState<SortDirection>('descending')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  const loadPage = useCallback(async (signal: AbortSignal) => {
    const status = filters.status === 'All'
      ? settings.review.showCompletedExceptions ? undefined : openStatuses
      : filters.status
    const todayStart = new Date()
    todayStart.setHours(0, 0, 0, 0)
    const [pageData, workflows, open, critical, unassigned, resolvedToday] = await Promise.all([
      getExceptions({
        search: filters.search,
        status,
        workflow: filters.workflow === 'All' ? undefined : filters.workflow,
        severity: filters.severity === 'All' ? undefined : filters.severity,
        assignment: filters.assignment === 'All' ? undefined : filters.assignment,
        sortBy: sortField,
        sortOrder: sortDirection === 'ascending' ? 'asc' : 'desc',
        page,
        pageSize,
      }, signal),
      getWorkflows({ pageSize: 100 }, signal),
      getExceptions({ status: openStatuses, pageSize: 1 }, signal),
      getExceptions({ status: openStatuses, severity: 'Critical', pageSize: 1 }, signal),
      getExceptions({ status: openStatuses, assignment: 'Unassigned', pageSize: 1 }, signal),
      getExceptions({ status: 'Resolved', resolvedAfter: todayStart.toISOString(), pageSize: 1 }, signal),
    ])
    return {
      pageData,
      workflows: workflows.data,
      summary: {
        open: open.pagination.total,
        critical: critical.pagination.total,
        unassigned: unassigned.pagination.total,
        resolvedToday: resolvedToday.pagination.total,
      },
    }
  }, [filters, page, pageSize, settings.review.showCompletedExceptions, sortDirection, sortField])
  const request = useApiData(loadPage)
  const result = request.status === 'success' ? request.data : null
  const records = useMemo(() => (result?.pageData.data ?? []).map((record: ApiException) => {
    const review = reviews[record.id]
    if (!review) return record
    return {
      ...record,
      status: review.decision === 'Approved' ? 'Resolved' as const : 'Rejected' as const,
      assignedReviewer: review.reviewerName,
      resolvedAt: review.reviewedAt,
    }
  }), [result, reviews])
  const pagination = result?.pageData.pagination

  const updateFilters = (next: ExceptionFiltersState) => { setFilters(next); setPage(1) }
  const clearFilters = () => updateFilters(initialFilters)
  const changeSort = (field: ExceptionSortField) => {
    if (field === sortField) setSortDirection((direction) => direction === 'ascending' ? 'descending' : 'ascending')
    else { setSortField(field); setSortDirection(field === 'severity' || field === 'status' ? 'descending' : 'ascending') }
    setPage(1)
  }
  const changePageSize = (size: number) => { setPageSize(size); setPage(1) }

  return <div className="exceptions-page">
    <PageHeader title="Exceptions" description="Review unusual results and problems found in your AI workflows." breadcrumbs={[{ label: 'Workspace', href: '/' }, { label: 'Exceptions' }]} />
    {request.status !== 'success' ? <ApiDataState state={request} loadingLabel="Loading exceptions from the backend…" /> : <>
      <p className="exceptions-context"><strong>{result?.pageData.pagination.total ?? 0} matching records</strong><span> · Read-only records from the development workspace.</span></p>
      {!settings.review.showCompletedExceptions && filters.status === 'All' && <p className="m-0 text-xs text-fg-muted">Completed exceptions are hidden by your Settings preference. Choose a specific status to view them.</p>}
      <ExceptionSummaryCards records={records} metrics={result?.summary} />
      <p className="m-0 text-[11px] text-fg-muted">Summary counts and filters use database records. Session-only review decisions appear in the list but do not change saved data, counts, or filters.</p>
      <ExceptionFilters filters={filters} resultCount={result?.pageData.pagination.total ?? 0} workflows={result?.workflows ?? []} onChange={updateFilters} onClear={clearFilters} />
      {records.length > 0 ? <>
        <ExceptionTable records={records} sortField={sortField} sortDirection={sortDirection} onSort={changeSort} />
        <Pagination page={pagination?.page ?? page} pageSize={pageSize} total={pagination?.total ?? 0} onPageChange={setPage} onPageSizeChange={changePageSize} />
      </> : <div className="min-w-0 overflow-hidden rounded-fg-lg border border-fg-border bg-white shadow-fg-sm"><EmptyState icon={<AlertCircle size={20} />} title="No exceptions match these filters" description="Try changing your search or filter selections to see more results." action={<Button variant="outline" size="sm" onClick={clearFilters} leadingIcon={<ListFilter size={14} />}>Clear filters</Button>} /></div>}
    </>}
  </div>
}
