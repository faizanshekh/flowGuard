import { useMemo, useState } from 'react'
import { AlertCircle, ListFilter } from 'lucide-react'
import { Button, EmptyState, PageHeader } from '../components/ui'
import { ExceptionFilters } from '../components/exceptions/ExceptionFilters'
import { ExceptionSummaryCards } from '../components/exceptions/ExceptionSummaryCards'
import { ExceptionTable, Pagination } from '../components/exceptions/ExceptionTable'
import { exceptionRecords } from '../data/exceptions'
import { useReviews } from '../context/useReviews'
import { useSettings } from '../context/useSettings'
import type { ExceptionFiltersState, ExceptionRecord, ExceptionSortField, SortDirection } from '../types/exceptions'

const initialFilters: ExceptionFiltersState = { search: '', status: 'All', severity: 'All', workflow: 'All', assignment: 'All' }
const severityRank = { Critical: 4, High: 3, Medium: 2, Low: 1 }
const statusRank = { Open: 4, 'In Review': 3, Resolved: 2, Rejected: 1 }

function compareRecords(a: ExceptionRecord, b: ExceptionRecord, field: ExceptionSortField) {
  if (field === 'detectedAt') return new Date(a.detectedAt).getTime() - new Date(b.detectedAt).getTime()
  if (field === 'severity') return severityRank[a.severity] - severityRank[b.severity]
  return statusRank[a.status] - statusRank[b.status]
}

export function ExceptionsPage() {
  const { reviews } = useReviews()
  const { settings } = useSettings()
  const records = useMemo(() => exceptionRecords.map((record) => {
    const review = reviews[record.id]
    if (!review) return record
    return { ...record, status: review.decision === 'Approved' ? 'Resolved' as const : 'Rejected' as const, assignedReviewer: review.reviewerName, resolvedAt: review.reviewedAt }
  }), [reviews])
  const [filters, setFilters] = useState<ExceptionFiltersState>(initialFilters)
  const [sortField, setSortField] = useState<ExceptionSortField>('detectedAt')
  const [sortDirection, setSortDirection] = useState<SortDirection>('descending')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  const filteredRecords = useMemo(() => {
    const query = filters.search.trim().toLocaleLowerCase()
    const matching = records.filter((record) => {
      const matchesSearch = query === '' || [record.id, record.title, record.description, record.workflowName].some((value) => value.toLocaleLowerCase().includes(query))
      const matchesStatus = filters.status === 'All' || record.status === filters.status
      const matchesCompletedPreference = settings.review.showCompletedExceptions || filters.status !== 'All' || record.status === 'Open' || record.status === 'In Review'
      const matchesSeverity = filters.severity === 'All' || record.severity === filters.severity
      const matchesWorkflow = filters.workflow === 'All' || record.workflowId === filters.workflow
      const matchesAssignment = filters.assignment === 'All' || (filters.assignment === 'Assigned' ? Boolean(record.assignedReviewer) : !record.assignedReviewer)
      return matchesSearch && matchesStatus && matchesCompletedPreference && matchesSeverity && matchesWorkflow && matchesAssignment
    })

    return matching.sort((a, b) => compareRecords(a, b, sortField) * (sortDirection === 'ascending' ? 1 : -1))
  }, [filters, records, settings.review.showCompletedExceptions, sortDirection, sortField])

  const pageCount = Math.max(1, Math.ceil(filteredRecords.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  const visibleRecords = useMemo(() => filteredRecords.slice((currentPage - 1) * pageSize, currentPage * pageSize), [currentPage, filteredRecords, pageSize])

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
    <p className="exceptions-context"><strong>{records.length} total records</strong><span> · Sample data for this workspace.</span></p>
    {!settings.review.showCompletedExceptions && filters.status === 'All' && <p className="m-0 text-xs text-fg-muted">Completed exceptions are hidden by your Settings preference. Choose a specific status to view them.</p>}
    <ExceptionSummaryCards records={records} />
    <ExceptionFilters filters={filters} resultCount={filteredRecords.length} onChange={updateFilters} onClear={clearFilters} />
    {visibleRecords.length > 0 ? <>
      <ExceptionTable records={visibleRecords} sortField={sortField} sortDirection={sortDirection} onSort={changeSort} />
      <Pagination page={currentPage} pageSize={pageSize} total={filteredRecords.length} onPageChange={setPage} onPageSizeChange={changePageSize} />
    </> : <div className="min-w-0 overflow-hidden rounded-fg-lg border border-fg-border bg-white shadow-fg-sm"><EmptyState icon={<AlertCircle size={20} />} title="No exceptions match these filters" description="Try changing your search or filter selections to see more results." action={<Button variant="outline" size="sm" onClick={clearFilters} leadingIcon={<ListFilter size={14} />}>Clear filters</Button>} /></div>}
  </div>
}
