export type ExecutionStatus = 'Successful' | 'Failed' | 'Needs review' | 'Running'
export type ExecutionStepStatus = 'Successful' | 'Failed' | 'Needs review' | 'Running' | 'Skipped'
export type ExecutionSortField = 'startedAt' | 'durationMs'
export type SortDirection = 'ascending' | 'descending'

export interface ExecutionStep {
  id: string
  name: string
  description: string
  status: ExecutionStepStatus
  durationMs: number | null
  output?: string
}

export interface ExecutionRecord {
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
  steps: ExecutionStep[]
}
