import { useCallback, useState } from 'react'
import type { FormEvent } from 'react'
import { ChevronDown, ChevronRight, Settings2 } from 'lucide-react'
import { Badge, Button, Card, Input, PageHeader, Select, Textarea } from '../components/ui'
import { ApiDataState } from '../components/ui/ApiDataState'
import { getWorkflow, getWorkflows } from '../api/client'
import { useSettings } from '../context/useSettings'
import { useApiData } from '../hooks/useApiData'
import type { ApiWorkflow } from '../api/types'
import { workflowSettingsCatalog, timeZoneOptions, dateFormatOptions } from '../data/settings'
import { exceptionRecords } from '../data/exceptions'
import type { ExceptionSeverity, ExceptionWorkflowId } from '../types/exceptions'
import type { NotificationPreferences, ReviewPreferences, WorkspaceSettings } from '../types/settings'

const severityOptions = (['Critical', 'High', 'Medium', 'Low'] as const).map((value) => ({ value, label: value }))
const notificationItems: { key: keyof NotificationPreferences; label: string; description: string }[] = [
  { key: 'newExceptions', label: 'New exceptions', description: 'When a workflow result is added to the review queue.' },
  { key: 'failedExecutions', label: 'Failed executions', description: 'When a workflow run ends without completing successfully.' },
  { key: 'reviewCompleted', label: 'Review completed', description: 'When a reviewer saves a decision for an exception.' },
  { key: 'dailySummary', label: 'Daily summary', description: 'A sample daily overview of workflow and review activity.' },
]

function Toggle({ checked, label, description, onChange }: { checked: boolean; label: string; description?: string; onChange: (checked: boolean) => void }) {
  return <label className="flex min-w-0 cursor-pointer items-start gap-3">
    <input className="mt-0.5 size-4 shrink-0 accent-fg-brand" type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
    <span className="min-w-0"><span className="block text-sm font-medium text-fg-primary">{label}</span>{description && <span className="mt-0.5 block text-xs leading-relaxed text-fg-muted [overflow-wrap:anywhere]">{description}</span>}</span>
  </label>
}

export function SettingsPage() {
  const { settings, saveWorkspace, setWorkflowMonitoring, setReviewPreference, setNotificationPreference } = useSettings()
  const [workspaceDraft, setWorkspaceDraft] = useState<WorkspaceSettings>(settings.workspace)
  const [expandedWorkflow, setExpandedWorkflow] = useState<ExceptionWorkflowId | null>(null)
  const [feedback, setFeedback] = useState('')
  const loadWorkflows = useCallback((signal: AbortSignal) => getWorkflows({ pageSize: 100 }, signal), [])
  const workflowsRequest = useApiData(loadWorkflows)
  const loadWorkflowDetails = useCallback(
    (signal: AbortSignal) => expandedWorkflow ? getWorkflow(expandedWorkflow, signal) : Promise.resolve(null),
    [expandedWorkflow],
  )
  const workflowDetailsRequest = useApiData(loadWorkflowDetails)

  const changeWorkspace = <Key extends keyof WorkspaceSettings>(key: Key, value: WorkspaceSettings[Key]) => {
    setWorkspaceDraft((current) => ({ ...current, [key]: value }))
    setFeedback('')
  }

  const saveWorkspaceChanges = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const cleanName = workspaceDraft.name.trim()
    if (!cleanName) {
      setFeedback('Enter a workspace name before saving.')
      return
    }
    const savedWorkspace = { ...workspaceDraft, name: cleanName, description: workspaceDraft.description.trim() }
    saveWorkspace(savedWorkspace)
    setWorkspaceDraft(savedWorkspace)
    setFeedback('Workspace settings saved for this session.')
  }

  const severitySummary = (workflowId: ExceptionWorkflowId) => {
    const severities = new Set<ExceptionSeverity>(exceptionRecords.filter((record) => record.workflowId === workflowId).map((record) => record.severity))
    return severityOptions.map((option) => option.value).filter((severity) => severities.has(severity))
  }

  return <div className="grid min-w-0 gap-5">
    <PageHeader title="Settings" description="Manage workspace preferences and local workflow monitoring options." breadcrumbs={[{ label: 'Workspace', href: '/' }, { label: 'Settings' }]} />

    <p className="m-0 rounded-fg-md border border-[#dcebe3] bg-[#f2f8f4] px-3 py-2.5 text-xs leading-relaxed text-fg-secondary" role="note">
      These are prototype settings stored in the current app session. They do not change external workflows or send real notifications. Refreshing the browser restores the sample defaults.
    </p>
    {feedback && <p className="m-0 text-xs font-medium text-fg-brand-hover" role="status">{feedback}</p>}

    <Card title="General workspace settings" description="Set the name and display preferences for this workspace. Existing sample timestamps are not reformatted by these preferences yet.">
      <form className="grid gap-4" onSubmit={saveWorkspaceChanges}>
        <Input label="Workspace name" value={workspaceDraft.name} onChange={(event) => changeWorkspace('name', event.target.value)} maxLength={80} required />
        <Textarea label="Workspace description" value={workspaceDraft.description} onChange={(event) => changeWorkspace('description', event.target.value)} rows={3} maxLength={240} />
        <div className="grid min-w-0 gap-4 sm:grid-cols-2">
          <Select label="Time zone" options={timeZoneOptions} value={workspaceDraft.timeZone} onChange={(event) => changeWorkspace('timeZone', event.target.value)} />
          <Select label="Date format" options={dateFormatOptions} value={workspaceDraft.dateFormat} onChange={(event) => changeWorkspace('dateFormat', event.target.value)} />
        </div>
        <div className="flex flex-wrap items-center gap-3 border-t border-fg-border pt-4">
          <Button type="submit" leadingIcon={<Settings2 size={15} />}>Save changes</Button>
          <Button type="button" variant="ghost" onClick={() => { setWorkspaceDraft(settings.workspace); setFeedback('Unsaved workspace edits were discarded.') }}>Discard edits</Button>
        </div>
      </form>
    </Card>

    <Card title="Workflow monitoring" description="Workflow details come from the development workspace. Monitoring controls remain local to this prototype.">
      {workflowsRequest.status !== 'success' ? <ApiDataState state={workflowsRequest} loadingLabel="Loading workflows from the backend…" /> : <div className="grid min-w-0 gap-3">
        {workflowsRequest.data.data.filter(isWorkflowId).map((workflow) => {
          const enabled = settings.workflowMonitoring[workflow.id]
          const isExpanded = expandedWorkflow === workflow.id
          const observedSeverities = severitySummary(workflow.id)
          return <article className="min-w-0 rounded-fg-md border border-fg-border bg-white p-4" key={workflow.id}>
            <div className="flex min-w-0 flex-wrap items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2"><h3 className="m-0 text-sm font-semibold text-fg-primary [overflow-wrap:anywhere]">{workflow.name}</h3><Badge variant={enabled ? 'success' : 'neutral'}>{enabled ? 'Monitoring on' : 'Monitoring off'}</Badge></div>
                <p className="mb-0 mt-1 text-xs leading-relaxed text-fg-muted [overflow-wrap:anywhere]">{workflow.description}</p>
              </div>
              <Toggle checked={enabled} label={enabled ? 'Enabled' : 'Disabled'} description="Local prototype setting" onChange={(checked) => { setWorkflowMonitoring(workflow.id, checked); setFeedback(`${workflow.name} monitoring ${checked ? 'enabled' : 'disabled'} for this session.`) }} />
            </div>
            <div className="mt-3 border-t border-fg-border pt-2">
              <Button size="sm" variant="ghost" onClick={() => setExpandedWorkflow(isExpanded ? null : workflow.id)} trailingIcon={isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />} aria-expanded={isExpanded}>
                {isExpanded ? 'Hide configuration' : 'View configuration'}
              </Button>
            </div>
            {isExpanded && <div className="mt-2">
              {workflowDetailsRequest.status === 'success' && workflowDetailsRequest.data
                ? <WorkflowDetails workflow={workflowDetailsRequest.data} enabled={enabled} observedSeverities={observedSeverities} />
                : <ApiDataState state={workflowDetailsRequest} loadingLabel="Loading workflow details…" />}
            </div>}
          </article>
        })}
      </div>}
    </Card>

    <div className="grid min-w-0 gap-4 xl:grid-cols-2">
      <Card title="Review preferences" description="Set sensible defaults for the human review queue.">
        <div className="grid gap-4">
          <Select label="Default review priority" options={severityOptions} value={settings.review.defaultPriority} onChange={(event) => { setReviewPreference('defaultPriority', event.target.value as ReviewPreferences['defaultPriority']); setFeedback('Review preferences updated for this session.') }} />
          <p className="-mt-2 mb-0 text-[11px] leading-relaxed text-fg-muted">This saved preference does not reorder the existing sample queue.</p>
          <Toggle checked={settings.review.requireReviewerNotes} label="Require reviewer notes" description={settings.review.requireReviewerNotes ? 'A note is required for a review decision in this prototype preference.' : 'Notes are encouraged but not required.'} onChange={(checked) => { setReviewPreference('requireReviewerNotes', checked); setFeedback('Review preferences updated for this session.') }} />
          <Toggle checked={settings.review.showCompletedExceptions} label="Show completed exceptions" description="Keep resolved and rejected records visible in the review area preference." onChange={(checked) => { setReviewPreference('showCompletedExceptions', checked); setFeedback('Review preferences updated for this session.') }} />
        </div>
      </Card>

      <Card title="Notification preferences" description="Choose which sample events would be useful to know about.">
        <div className="grid divide-y divide-fg-border">
          {notificationItems.map((item) => <div className="py-3 first:pt-0 last:pb-0" key={item.key}>
            <Toggle checked={settings.notifications[item.key]} label={item.label} description={item.description} onChange={(checked) => { setNotificationPreference(item.key, checked); setFeedback('Notification preferences updated for this session. No notification was sent.') }} />
          </div>)}
        </div>
      </Card>
    </div>
  </div>
}

function isWorkflowId(workflow: ApiWorkflow): workflow is ApiWorkflow & { id: ExceptionWorkflowId } {
  return workflowSettingsCatalog.some((knownWorkflow) => knownWorkflow.id === workflow.id)
}

function WorkflowDetails({ workflow, enabled, observedSeverities }: { workflow: ApiWorkflow; enabled: boolean; observedSeverities: ExceptionSeverity[] }) {
  return <div className="grid gap-2 rounded-fg-md bg-fg-surface-muted p-3 text-xs leading-relaxed text-fg-secondary">
    <p className="m-0"><strong className="text-fg-primary">Workflow description:</strong> {workflow.description}</p>
    <p className="m-0"><strong className="text-fg-primary">Database monitoring default:</strong> {workflow.monitoringEnabled === undefined ? 'Not provided' : workflow.monitoringEnabled ? 'On' : 'Off'}. This is read-only.</p>
    <p className="m-0"><strong className="text-fg-primary">Local monitoring state:</strong> {enabled ? 'On' : 'Off'}. Changing this display setting does not change a backend workflow.</p>
    <p className="m-0"><strong className="text-fg-primary">Severity levels in existing sample exceptions:</strong> {observedSeverities.length ? observedSeverities.join(', ') : 'No sample exceptions'}. These are existing record values, not a configurable threshold.</p>
  </div>
}
