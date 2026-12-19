export type OverviewRange = '24h' | '7d' | '30d'

export type TrendTone = 'positive' | 'watch' | 'negative' | 'neutral'

export type WorkflowStatus = 'Healthy' | 'Needs review' | 'Degraded'

export type ExceptionSeverity = 'Low' | 'Medium' | 'High'

export type ActivityKind = 'success' | 'review' | 'failure' | 'retry'

export interface ExecutionBucket {
  label: string
  successful: number
  failed: number
  needsReview: number
}

export interface WorkflowPerformanceRecord {
  id: string
  name: string
  executions: number
  successful: number
  exceptions: number
  status: WorkflowStatus
}

export interface OverviewException {
  id: string
  title: string
  workflowName: string
  severity: ExceptionSeverity
  detectedAt: string
  reviewStatus: 'Awaiting review'
}

export interface RecentActivityItem {
  id: string
  description: string
  workflowName: string
  timestamp: string
  kind: ActivityKind
}

export interface OverviewDataset {
  label: string
  executions: number
  successful: number
  failed: number
  needsReview: number
  pendingReview: number
  executionComparison: string
  executionTrend: TrendTone
  successComparison: string
  successTrend: TrendTone
  reviewComparison: string
  reviewTrend: TrendTone
  failureComparison: string
  failureTrend: TrendTone
  activity: ExecutionBucket[]
  workflows: WorkflowPerformanceRecord[]
  exceptions: OverviewException[]
  recentActivity: RecentActivityItem[]
}
