import type { ExceptionSeverity, ExceptionWorkflowId } from './exceptions'

export interface WorkspaceSettings {
  name: string
  description: string
  timeZone: string
  dateFormat: string
}

export interface ReviewPreferences {
  defaultPriority: ExceptionSeverity
  requireReviewerNotes: boolean
  showCompletedExceptions: boolean
}

export interface NotificationPreferences {
  newExceptions: boolean
  failedExecutions: boolean
  reviewCompleted: boolean
  dailySummary: boolean
}

export interface FlowGuardSettings {
  workspace: WorkspaceSettings
  workflowMonitoring: Record<ExceptionWorkflowId, boolean>
  review: ReviewPreferences
  notifications: NotificationPreferences
}

export interface WorkflowSettingDefinition {
  id: ExceptionWorkflowId
  name: string
  description: string
}
