import { useState } from 'react'
import { Check, Inbox, MoreHorizontal, Play, Plus, RefreshCw } from 'lucide-react'
import { Badge, Button, Card, EmptyState, IconButton, Input, PageHeader, Select, Skeleton, Textarea } from '../components/ui'

const reviewerOptions = [
  { label: 'Avery Chen', value: 'avery' },
  { label: 'Jordan Lee', value: 'jordan' },
  { label: 'Unassigned', value: 'unassigned' },
]

export function UiPreviewPage() {
  const [actionMessage, setActionMessage] = useState('')
  const [refreshCount, setRefreshCount] = useState(0)

  return (
    <div className="grid gap-6">
      <PageHeader
        title="UI component preview"
        description="A development page for checking FlowGuard’s reusable controls, status styles and responsive layout."
        breadcrumbs={[{ label: 'Workspace', href: '/' }, { label: 'UI preview' }]}
        actions={<Button leadingIcon={<Plus size={15} />} onClick={() => setActionMessage('New workflow action clicked.')}>New workflow</Button>}
      />
      {actionMessage && <p className="m-0 min-h-[18px] text-xs text-fg-brand-hover" role="status">{actionMessage}</p>}

      <div className="grid min-w-0 grid-cols-1 gap-4 min-[961px]:grid-cols-2">
        <Card title="Buttons" description="Variants, sizes, icon placement, disabled and loading states.">
          <div className="grid gap-[15px]">
            <div className="flex flex-wrap items-center gap-2">
              <Button onClick={() => setActionMessage('Review exceptions action clicked.')}>Primary</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="outline">Outline</Button>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button variant="ghost">Ghost</Button>
              <Button variant="destructive">Destructive</Button>
              <Button disabled>Disabled</Button>
              <Button loading>Loading</Button>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button size="sm">Small</Button><Button size="md">Medium</Button><Button size="lg">Large</Button>
              <Button leadingIcon={<Play size={14} />}>Run workflow</Button>
              <Button variant="outline" trailingIcon={<RefreshCw size={14} />}>Retry</Button>
            </div>
          </div>
        </Card>

        <Card title="Icon buttons" description="Icon-only actions include a required accessible label and tooltip.">
          <div className="flex flex-wrap items-center gap-2">
            <IconButton label="Add workflow" tooltip="Add workflow" icon={<Plus size={17} />} onClick={() => setActionMessage('Add workflow icon button clicked.')} />
            <IconButton label="More execution actions" icon={<MoreHorizontal size={18} />} />
            <IconButton label="Refresh executions" size="sm" icon={<RefreshCw size={15} />} onClick={() => setRefreshCount((count) => count + 1)} />
            <span className="text-[11px] leading-[1.45] text-fg-muted [overflow-wrap:anywhere]" role="status">Refresh clicked {refreshCount} times</span>
          </div>
        </Card>

        <Card title="Cards and status badges" description="Shared surfaces and text-labeled status indicators.">
          <div className="grid gap-[15px]">
            <Card title="Invoice processing" description="Workflow name · Last updated 2 minutes ago">
              <div className="flex flex-wrap items-center gap-2"><Badge variant="success">Healthy</Badge><Badge variant="warning">Needs review</Badge><Badge variant="error">Failed</Badge><Badge variant="info">In progress</Badge><Badge>Draft</Badge></div>
            </Card>
            <div className="flex flex-wrap items-center gap-2" aria-label="Exception statuses"><Badge variant="warning">Exception status: Pending review</Badge><Badge variant="success">Resolved</Badge></div>
          </div>
        </Card>

        <Card title="Form controls" description="Labels, helper text, validation messages and native keyboard behavior.">
          <div className="grid gap-4">
            <Input label="Workflow name" placeholder="e.g. Invoice processing" helperText="Use a clear name your team will recognize." />
            <Input label="Execution ID" defaultValue="EX-2048-0192" />
            <Select label="Reviewer" options={reviewerOptions} placeholder="Select a reviewer" defaultValue="" />
            <Select label="Exception status" options={[{ label: 'Pending review', value: 'pending' }, { label: 'Resolved', value: 'resolved' }, { label: 'Escalated', value: 'escalated' }]} defaultValue="pending" />
            <Textarea label="Review note" placeholder="Add context for the audit history…" helperText="Notes are typically visible to your workspace team." rows={3} />
            <Input label="Required reviewer" error="Choose a reviewer before assigning this exception." aria-invalid="true" />
          </div>
        </Card>

        <Card title="Page header" description="Use a consistent title, breadcrumbs, description and action area.">
          <PageHeader title="Exceptions" description="Review workflow outputs that need a human decision." breadcrumbs={[{ label: 'Workspace', href: '/' }, { label: 'Exceptions' }]} actions={<Button size="sm" leadingIcon={<Check size={14} />}>Review queue</Button>} />
        </Card>

        <Card title="Empty state" description="Use when a section has no items to show yet.">
          <EmptyState icon={<Inbox size={20} />} title="No exceptions to review" description="New exceptions from your workflows will appear here for review." action={<Button variant="outline" size="sm" onClick={() => setActionMessage('Exception queue refresh requested.')}>Refresh queue</Button>} />
        </Card>

        <Card title="Skeleton loading" description="Neutral placeholders for content that is still loading.">
          <div className="grid min-w-0 gap-3">
            <div className="flex flex-wrap items-center gap-2"><Skeleton variant="circle" /><div className="grid min-w-0 flex-1 gap-3"><Skeleton variant="text" width="42%" /><Skeleton variant="text" width="68%" /></div></div>
            <Skeleton variant="rect" height={92} />
          </div>
        </Card>
      </div>
    </div>
  )
}
