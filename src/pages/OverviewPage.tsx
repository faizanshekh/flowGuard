import { useState } from 'react'
import { AlertTriangle, CircleCheck, CircleX, Layers3 } from 'lucide-react'
import { overviewData, overviewRanges } from '../data/overview'
import { Select } from '../components/ui'
import { ExecutionActivityChart } from '../components/overview/ExecutionActivityChart'
import { MetricCard } from '../components/overview/MetricCard'
import { RecentActivity } from '../components/overview/RecentActivity'
import { RecentExceptions } from '../components/overview/RecentExceptions'
import { WorkflowPerformance } from '../components/overview/WorkflowPerformance'
import { PageHeader } from '../components/ui/PageHeader'
import type { OverviewRange } from '../types/overview'

export function OverviewPage() {
  const [range, setRange] = useState<OverviewRange>('7d')
  const data = overviewData[range]
  const successRate = ((data.successful / data.executions) * 100).toFixed(1)
  const numberFormat = new Intl.NumberFormat('en-US')

  return (
    <div className="overview-page">
      <PageHeader
        title="Overview"
        description="See how your AI workflows are doing and what needs attention."
        breadcrumbs={[{ label: 'Workspace', href: '/' }, { label: 'Overview' }]}
        actions={<Select
          aria-label="Dashboard date range"
          className="overview-range-select"
          label="Date range"
          options={overviewRanges}
          value={range}
          onChange={(event) => setRange(event.target.value as OverviewRange)}
        />}
      />

      <div className="overview-prototype-note" role="note">
        <span className="overview-prototype-note__mark" aria-hidden="true">i</span>
        <p><strong>Mock data prototype</strong><span>Not connected to live workflows. Overview totals are sample aggregates; workflow, execution, and exception details come from the development database.</span></p>
      </div>

      <section className="overview-metrics" aria-label={`Key metrics for ${data.label}`}>
        <MetricCard title="Total executions" value={numberFormat.format(data.executions)} icon={<Layers3 size={17} />} description="AI workflow tasks in this period" comparison={data.executionComparison} trend={data.executionTrend} accent="brand" />
        <MetricCard title="Success rate" value={`${successRate}%`} icon={<CircleCheck size={17} />} description={`${numberFormat.format(data.successful)} successful executions`} comparison={data.successComparison} trend={data.successTrend} accent="success" />
        <MetricCard title="Needs review" value={numberFormat.format(data.pendingReview)} icon={<AlertTriangle size={17} />} description="Open exceptions awaiting review" comparison={data.reviewComparison} trend={data.reviewTrend} accent="warning" />
        <MetricCard title="Failed executions" value={numberFormat.format(data.failed)} icon={<CircleX size={17} />} description="Tasks the AI could not complete" comparison={data.failureComparison} trend={data.failureTrend} accent="error" />
      </section>

      <section className="overview-primary-grid" aria-label="Execution activity and review queue">
        <ExecutionActivityChart buckets={data.activity} rangeLabel={data.label} />
        <RecentExceptions exceptions={data.exceptions} />
      </section>

      <section className="overview-secondary-grid" aria-label="Workflow performance and recent activity">
        <WorkflowPerformance workflows={data.workflows} />
        <RecentActivity items={data.recentActivity} />
      </section>
    </div>
  )
}
