export type ExceptionSeverity = 'Critical' | 'High' | 'Medium' | 'Low'
export type ExceptionStatus = 'Open' | 'In Review' | 'Resolved' | 'Rejected'
export type ExceptionWorkflowId = 'customer-support' | 'invoice-processing' | 'order-classification' | 'refund-handling'

export interface ExceptionRecord {
  id: string
  title: string
  description: string
  workflowId: ExceptionWorkflowId
  workflowName: string
  severity: ExceptionSeverity
  status: ExceptionStatus
  assignedReviewer: string | null
  detectedAt: string
  resolvedAt: string | null
  confidenceScore: number
  executionId: string
  customerMessage: string
  aiResponse: string
}

export type ExceptionSortField = 'detectedAt' | 'severity' | 'status'
export type SortDirection = 'ascending' | 'descending'

export interface ExceptionFiltersState {
  search: string
  status: 'All' | ExceptionStatus
  severity: 'All' | ExceptionSeverity
  workflow: 'All' | ExceptionWorkflowId
  assignment: 'All' | 'Assigned' | 'Unassigned'
}
