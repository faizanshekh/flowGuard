import { Card } from '../ui'
import type { WorkflowInsight } from '../../types/analytics'

function durationLabel(duration: number | null) {
  return duration === null ? 'Not available' : `${(duration / 1000).toFixed(1)} sec`
}

export function WorkflowInsights({ workflows }: { workflows: WorkflowInsight[] }) {
  return <Card title="Workflow performance" description="Compare execution outcomes and average duration for each workflow.">
    {workflows.length === 0 ? <p className="m-0 text-sm text-fg-muted">No workflow executions were recorded in this period.</p> : <div className="divide-y divide-fg-border">
      {workflows.map((workflow) => <article className="min-w-0 py-4 first:pt-0 last:pb-0" key={workflow.id}>
        <div className="flex min-w-0 flex-wrap items-start justify-between gap-x-4 gap-y-1"><h3 className="m-0 min-w-0 text-sm font-semibold text-fg-primary [overflow-wrap:anywhere]">{workflow.name}</h3><span className={`shrink-0 text-xs font-semibold ${workflow.failed ? 'text-fg-error' : 'text-fg-success'}`}>{workflow.successRate.toFixed(1)}% successful</span></div>
        <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-3 sm:grid-cols-4">
          <div><dt className="text-[11px] text-fg-muted">Executions</dt><dd className="m-0 mt-0.5 text-xs font-medium text-fg-primary">{workflow.total.toLocaleString()}</dd></div>
          <div><dt className="text-[11px] text-fg-muted">Successful</dt><dd className="m-0 mt-0.5 text-xs font-medium text-fg-success">{workflow.successful.toLocaleString()}</dd></div>
          <div><dt className="text-[11px] text-fg-muted">Failed / review</dt><dd className="m-0 mt-0.5 text-xs font-medium text-fg-primary">{workflow.failed} / {workflow.needsReview}</dd></div>
          <div><dt className="text-[11px] text-fg-muted">Avg. duration</dt><dd className="m-0 mt-0.5 text-xs font-medium text-fg-primary">{durationLabel(workflow.averageDurationMs)}</dd></div>
        </dl>
      </article>)}
    </div>}
  </Card>
}
