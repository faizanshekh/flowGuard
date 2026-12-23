import { createContext } from 'react'
import type { ExceptionWorkflowId } from '../types/exceptions'
import type { FlowGuardSettings, NotificationPreferences, ReviewPreferences, WorkspaceSettings } from '../types/settings'

export interface SettingsContextValue {
  settings: FlowGuardSettings
  saveWorkspace: (workspace: WorkspaceSettings) => void
  setWorkflowMonitoring: (workflowId: ExceptionWorkflowId, enabled: boolean) => void
  setReviewPreference: <Key extends keyof ReviewPreferences>(key: Key, value: ReviewPreferences[Key]) => void
  setNotificationPreference: <Key extends keyof NotificationPreferences>(key: Key, value: NotificationPreferences[Key]) => void
}

export const SettingsContext = createContext<SettingsContextValue | null>(null)
