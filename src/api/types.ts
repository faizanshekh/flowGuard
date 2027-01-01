import type {
  ExceptionRecord,
  ExceptionSeverity,
  ExceptionStatus,
} from '../types/exceptions'
import type {
  ExecutionStatus,
  ExecutionStep,
} from '../types/executions'

export interface ApiPagination {
  total: number
  page: number
  pageSize: number
  totalPages: number
}

export interface ApiPage<T> {
  data: T[]
  pagination: ApiPagination
}

export interface ApiWorkflow {
  id: string
  name: string
  description: string
  monitoringEnabled?: boolean
  createdAt?: string
  updatedAt?: string
}

export interface ApiExecutionSummary {
  id: string
  workflowId: string
  workflowName: string
  status: ExecutionStatus
  startedAt: string
  completedAt: string | null
  durationMs: number | null
  stepCount: number
  relatedExceptionId: string | null
  summary: string
}

export interface ApiExecutionDetail extends ApiExecutionSummary {
  workflow: ApiWorkflow
  relatedException: {
    id: string
    title: string
    status: ExceptionStatus
    severity: ExceptionSeverity
  } | null
  steps: ExecutionStep[]
}

export interface ApiException extends ExceptionRecord {}

export interface ApiReviewDecision {
  decision: 'Approved' | 'Rejected'
  correctedResponse: string
  reviewerNotes: string
  reviewerName: string
  reviewedAt: string
}

export type ApiAuditEventType = 'ReviewApproved' | 'ReviewRejected'

export interface ApiAuditEvent {
  id: string
  eventType: ApiAuditEventType
  decision: ApiReviewDecision['decision']
  previousStatus: ExceptionStatus
  resultingStatus: ExceptionStatus
  reviewerName: string
  reviewerNotes: string
  correctedResponse: string
  createdAt: string
  exception: {
    id: string
    title: string
  }
  workflow: {
    id: string
    name: string
  }
  execution: {
    id: string
  }
}

export interface ApiExceptionDetail extends ApiException {
  workflow: ApiWorkflow
  execution: ApiExecutionSummary & {
    workflowId: string
    steps: ExecutionStep[]
  }
  reviewDecision: ApiReviewDecision | null
}

export interface SaveExceptionReviewInput {
  decision: ApiReviewDecision['decision']
  correctedResponse: string
  reviewerNotes: string
  reviewerName: string
}

export interface SaveExceptionReviewResponse {
  exception: Pick<ApiException, 'id' | 'status' | 'assignedReviewer' | 'resolvedAt'>
  reviewDecision: ApiReviewDecision
}

export interface ListQuery {
  page?: number
  pageSize?: number
  search?: string
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
  status?: string
  workflow?: string
  severity?: string
  assignment?: string
  resolvedAfter?: string
  eventType?: string
  exception?: string
  from?: string
  to?: string
}
