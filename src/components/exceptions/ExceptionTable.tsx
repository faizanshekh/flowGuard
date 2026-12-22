import { ArrowDown, ArrowUp, ArrowUpDown, Eye } from 'lucide-react'
import { Link } from 'react-router'
import { Badge, Button } from '../ui'
import type { ExceptionRecord, ExceptionSortField, SortDirection } from '../../types/exceptions'

interface ExceptionTableProps {
  records: ExceptionRecord[]
  sortField: ExceptionSortField
  sortDirection: SortDirection
  onSort: (field: ExceptionSortField) => void
}

const severityVariant = { Critical: 'error', High: 'error', Medium: 'warning', Low: 'neutral' } as const
const statusVariant = { Open: 'info', 'In Review': 'warning', Resolved: 'success', Rejected: 'neutral' } as const
function formatDetectedAt(value: string) {
  const minutes = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 60_000))
  if (minutes < 60) return `${minutes} min ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours} hr${hours === 1 ? '' : 's'} ago`
  return `${Math.floor(hours / 24)} days ago`
}

function SortButton({ field, label, active, direction, onSort }: { field: ExceptionSortField; label: string; active: boolean; direction: SortDirection; onSort: (field: ExceptionSortField) => void }) {
  const Icon = active ? direction === 'ascending' ? ArrowUp : ArrowDown : ArrowUpDown
  return <button className="exception-sort" type="button" onClick={() => onSort(field)} aria-label={`Sort by ${label}${active ? `, currently ${direction}` : ''}`} aria-pressed={active}><span>{label}</span><Icon size={13} aria-hidden="true" /></button>
}

function ExceptionBadges({ record }: { record: ExceptionRecord }) {
  return <div className="exception-row__badges"><Badge className="exception-severity-badge" variant={severityVariant[record.severity]}>{record.severity === 'Critical' ? 'Critical • Urgent' : record.severity}</Badge><Badge variant={statusVariant[record.status]}>{record.status}</Badge></div>
}

export function ExceptionTable({ records, sortField, sortDirection, onSort }: ExceptionTableProps) {
  return <div className="exception-list min-w-0 overflow-hidden rounded-fg-lg border border-fg-border bg-white shadow-fg-sm">
    <div className="exception-table-wrap">
      <table className="exception-table">
        <caption className="overview-sr-only">Exceptions matching the current search and filters</caption>
        <thead><tr><th scope="col">Exception</th><th scope="col">Workflow</th><th scope="col"><SortButton field="severity" label="Severity" active={sortField === 'severity'} direction={sortDirection} onSort={onSort} /></th><th scope="col"><SortButton field="status" label="Status" active={sortField === 'status'} direction={sortDirection} onSort={onSort} /></th><th scope="col">Reviewer</th><th scope="col"><SortButton field="detectedAt" label="Detected" active={sortField === 'detectedAt'} direction={sortDirection} onSort={onSort} /></th><th scope="col"><span className="overview-sr-only">Action</span></th></tr></thead>
        <tbody>{records.map((record) => <tr key={record.id}>
          <td><div className="exception-row__title"><strong title={record.title}>{record.title}</strong><span title={`${record.id} · ${record.description}`}>{record.id} · {record.description}</span></div></td>
          <td><span className="exception-row__workflow" title={record.workflowName}>{record.workflowName}</span></td>
          <td><Badge className="exception-severity-badge" variant={severityVariant[record.severity]}>{record.severity === 'Critical' ? 'Critical • Urgent' : record.severity}</Badge></td>
          <td><Badge variant={statusVariant[record.status]}>{record.status}</Badge></td>
          <td>{record.assignedReviewer ? <span className="exception-reviewer">{record.assignedReviewer}</span> : <span className="exception-unassigned">Unassigned</span>}</td>
          <td><time dateTime={record.detectedAt}>{formatDetectedAt(record.detectedAt)}</time></td>
          <td><Link className="exception-view-link" to={`/exceptions/${record.id}`} aria-label={`View details for ${record.id}`}><Eye size={15} aria-hidden="true" /><span>View</span></Link></td>
        </tr>)}</tbody>
      </table>
    </div>
    <div className="exception-mobile-list">{records.map((record) => <article className="exception-mobile-card" key={record.id}>
      <div className="exception-mobile-card__heading"><div><span className="exception-mobile-card__id">{record.id}</span><h3>{record.title}</h3></div><ExceptionBadges record={record} /></div>
      <p className="exception-mobile-card__description">{record.description}</p>
      <dl className="exception-mobile-card__meta"><div><dt>Workflow</dt><dd>{record.workflowName}</dd></div><div><dt>Reviewer</dt><dd>{record.assignedReviewer ?? 'Unassigned'}</dd></div><div><dt>Detected</dt><dd><time dateTime={record.detectedAt}>{formatDetectedAt(record.detectedAt)}</time></dd></div></dl>
      <Link className="exception-mobile-card__link" to={`/exceptions/${record.id}`}>View details <Eye size={14} aria-hidden="true" /></Link>
    </article>)}</div>
  </div>
}

export function Pagination({ page, pageSize, total, onPageChange, onPageSizeChange }: { page: number; pageSize: number; total: number; onPageChange: (page: number) => void; onPageSizeChange: (size: number) => void }) {
  const pageCount = Math.max(1, Math.ceil(total / pageSize))
  const start = total === 0 ? 0 : (page - 1) * pageSize + 1
  const end = Math.min(page * pageSize, total)
  return <div className="exception-pagination">
    <p>Showing <strong>{start}–{end}</strong> of <strong>{total}</strong></p>
    <div className="exception-pagination__controls"><label>Rows per page <select value={pageSize} onChange={(event) => onPageSizeChange(Number(event.target.value))}><option value={10}>10</option><option value={20}>20</option><option value={50}>50</option></select></label>
      <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>Previous</Button><span aria-live="polite">Page {page} of {pageCount}</span><Button size="sm" variant="outline" disabled={page >= pageCount} onClick={() => onPageChange(page + 1)}>Next</Button>
    </div>
  </div>
}
