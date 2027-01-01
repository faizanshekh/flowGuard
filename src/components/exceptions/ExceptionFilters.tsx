import { Search, SlidersHorizontal, X } from 'lucide-react'
import { Button, Input, Select } from '../ui'
import type { ApiWorkflow } from '../../api/types'
import type { ExceptionFiltersState } from '../../types/exceptions'

interface ExceptionFiltersProps {
  filters: ExceptionFiltersState
  resultCount: number
  workflows: ApiWorkflow[]
  onChange: (next: ExceptionFiltersState) => void
  onClear: () => void
}

const statusOptions = ['All', 'Open', 'In Review', 'Resolved', 'Rejected'].map((value) => ({ value, label: value === 'All' ? 'All statuses' : value }))
const severityOptions = ['All', 'Critical', 'High', 'Medium', 'Low'].map((value) => ({ value, label: value === 'All' ? 'All severities' : value }))

export function ExceptionFilters({ filters, resultCount, workflows, onChange, onClear }: ExceptionFiltersProps) {
  const hasFilters = filters.search !== '' || filters.status !== 'All' || filters.severity !== 'All' || filters.workflow !== 'All' || filters.assignment !== 'All'
  const update = <K extends keyof ExceptionFiltersState>(key: K, value: ExceptionFiltersState[K]) => onChange({ ...filters, [key]: value })

  return <section className="exception-filters min-w-0 overflow-hidden rounded-fg-lg border border-fg-border bg-white shadow-fg-sm" aria-label="Search and filter exceptions">
    <div className="exception-filters__heading"><div><SlidersHorizontal size={16} /><h2>Search and filter</h2></div><span>{resultCount} matching {resultCount === 1 ? 'exception' : 'exceptions'}</span></div>
    <div className="exception-filters__controls">
      <Input label="Search exceptions" aria-label="Search exceptions" placeholder="Search title, ID, workflow or details" value={filters.search} onChange={(event) => update('search', event.target.value)} className="exception-filters__search-control" />
      <Select label="Status" options={statusOptions} value={filters.status} onChange={(event) => update('status', event.target.value as ExceptionFiltersState['status'])} />
      <Select label="Severity" options={severityOptions} value={filters.severity} onChange={(event) => update('severity', event.target.value as ExceptionFiltersState['severity'])} />
      <Select label="Workflow" options={[{ value: 'All', label: 'All workflows' }, ...workflows.map((workflow) => ({ value: workflow.id, label: workflow.name }))]} value={filters.workflow} onChange={(event) => update('workflow', event.target.value as ExceptionFiltersState['workflow'])} />
      <Select label="Assignment" options={[{ value: 'All', label: 'All assignments' }, { value: 'Assigned', label: 'Assigned' }, { value: 'Unassigned', label: 'Unassigned' }]} value={filters.assignment} onChange={(event) => update('assignment', event.target.value as ExceptionFiltersState['assignment'])} />
    </div>
    <div className="exception-filters__footer"><p><Search size={13} aria-hidden="true" /> Results update as you refine filters.</p>{hasFilters && <Button variant="ghost" size="sm" onClick={onClear} leadingIcon={<X size={14} />}>Clear filters</Button>}</div>
  </section>
}
