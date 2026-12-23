import { useState } from 'react'
import type { ReactNode } from 'react'
import type { ExceptionWorkflowId } from '../types/exceptions'
import type { FlowGuardSettings, NotificationPreferences, ReviewPreferences, WorkspaceSettings } from '../types/settings'
import { SettingsContext } from './settingsStore'

function makeDefaultSettings(): FlowGuardSettings {
  return {
    workspace: {
      name: 'FlowGuard Workspace',
      description: 'Monitor AI workflows and review exceptions.',
      timeZone: 'UTC',
      dateFormat: 'MM/DD/YYYY',
    },
    workflowMonitoring: {
      'customer-support': true,
      'invoice-processing': true,
      'order-classification': true,
      'refund-handling': true,
    },
    review: {
      defaultPriority: 'High',
      requireReviewerNotes: false,
      showCompletedExceptions: true,
    },
    notifications: {
      newExceptions: true,
      failedExecutions: true,
      reviewCompleted: true,
      dailySummary: false,
    },
  }
}

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState(makeDefaultSettings)

  const saveWorkspace = (workspace: WorkspaceSettings) => {
    setSettings((current) => ({ ...current, workspace }))
  }

  const setWorkflowMonitoring = (workflowId: ExceptionWorkflowId, enabled: boolean) => {
    setSettings((current) => ({
      ...current,
      workflowMonitoring: { ...current.workflowMonitoring, [workflowId]: enabled },
    }))
  }

  const setReviewPreference = <Key extends keyof ReviewPreferences>(key: Key, value: ReviewPreferences[Key]) => {
    setSettings((current) => ({ ...current, review: { ...current.review, [key]: value } }))
  }

  const setNotificationPreference = <Key extends keyof NotificationPreferences>(key: Key, value: NotificationPreferences[Key]) => {
    setSettings((current) => ({ ...current, notifications: { ...current.notifications, [key]: value } }))
  }

  return <SettingsContext.Provider value={{ settings, saveWorkspace, setWorkflowMonitoring, setReviewPreference, setNotificationPreference }}>{children}</SettingsContext.Provider>
}
