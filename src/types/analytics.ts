import type { ExceptionSeverity, ExceptionStatus } from './exceptions'
import type { ExecutionStatus } from './executions'

export type AnalyticsRange = '7d' | '30d' | '90d' | 'all'

export interface AnalyticsTrendBucket {
  label: string
  successful: number
  failed: number
  needsReview: number
  running: number
}

export interface WorkflowInsight {
  id: string
  name: string
  total: number
  successful: number
  failed: number
  needsReview: number
  running: number
  successRate: number
  averageDurationMs: number | null
}

export interface AnalyticsSnapshot {
  totalExecutions: number
  successfulExecutions: number
  failedExecutions: number
  successRate: number
  pendingExceptions: number
  exceptionResolutionRate: number
  averageDurationMs: number | null
  runningExecutions: number
  executionsByStatus: Record<ExecutionStatus, number>
  trends: AnalyticsTrendBucket[]
  workflows: WorkflowInsight[]
  exceptionsBySeverity: Record<ExceptionSeverity, number>
  exceptionsByStatus: Record<ExceptionStatus, number>
  approvedReviews: number
  rejectedReviews: number
  reviewedExceptions: number
  exceptionCount: number
  dataCoverageDays: number
  insights: string[]
}
