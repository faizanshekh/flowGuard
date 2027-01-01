import { useMemo, useState } from 'react'
import { Activity, AlertTriangle, CheckCircle2, Clock3, ListChecks, XCircle } from 'lucide-react'
import { ExceptionInsights } from '../components/analytics/ExceptionInsights'
import { ExecutionTrendChart } from '../components/analytics/ExecutionTrendChart'
import { WorkflowInsights } from '../components/analytics/WorkflowInsights'
import { Card, PageHeader, Select } from '../components/ui'
import { analyticsRanges, buildAnalytics } from '../data/analytics'
import { useReviews } from '../context/useReviews'
import type { AnalyticsRange } from '../types/analytics'

function durationLabel(duration: number | null) {
  return duration === null ? 'Not available' : `${(duration / 1000).toFixed(1)} sec`
}

export function AnalyticsPage() {
  const [range, setRange] = useState<AnalyticsRange>('7d')
  const { reviews } = useReviews()
  const data = useMemo(() => buildAnalytics(range, reviews), [range, reviews])
  const periodLabel = analyticsRanges.find((item) => item.value === range)?.label.toLowerCase() ?? 'the selected period'
  const metricCards = [
    { label: 'Total executions', value: data.totalExecutions.toLocaleString(), detail: `${data.runningExecutions} currently running`, icon: Activity, tone: 'text-fg-brand' },
    { label: 'Success rate', value: `${data.successRate.toFixed(1)}%`, detail: `${data.successfulExecutions.toLocaleString()} of ${data.totalExecutions - data.runningExecutions} completed runs`, icon: CheckCircle2, tone: 'text-fg-success' },
    { label: 'Failed executions', value: data.failedExecutions.toLocaleString(), detail: 'Runs that ended unsuccessfully', icon: XCircle, tone: 'text-fg-error' },
    { label: 'Waiting for review', value: data.pendingExceptions.toLocaleString(), detail: 'Open exceptions without a saved decision', icon: AlertTriangle, tone: 'text-fg-warning' },
    { label: 'Review completion', value: `${data.exceptionResolutionRate.toFixed(1)}%`, detail: `${data.reviewedExceptions} with a final status or saved decision`, icon: ListChecks, tone: 'text-fg-info' },
    { label: 'Average duration', value: durationLabel(data.averageDurationMs), detail: 'Completed runs with a recorded duration', icon: Clock3, tone: 'text-fg-secondary' },
  ]

  return <div className="grid min-w-0 gap-5">
    <PageHeader
      title="Analytics"
      description="Understand workflow reliability, review volume, and performance over time."
      breadcrumbs={[{ label: 'Workspace', href: '/' }, { label: 'Analytics' }]}
      actions={<Select label="Date range" aria-label="Analytics date range" options={analyticsRanges} value={range} onChange={(event) => setRange(event.target.value as AnalyticsRange)} className="w-[190px] max-[960px]:w-full" />}
    />

    <p className="m-0 rounded-fg-md border border-[#dcebe3] bg-[#f2f8f4] px-3 py-2.5 text-xs leading-relaxed text-fg-secondary" role="note">
      {range === 'all'
        ? `All time includes the ${data.totalExecutions} executions and ${data.exceptionCount} exceptions currently in this sample. It is not production history.`
        : `This sample has records going back about ${data.dataCoverageDays} ${data.dataCoverageDays === 1 ? 'day' : 'days'}. Wider date ranges include only records available in the sample; no missing history is estimated.`}
      {' '}This screen still uses sample analytics and only reflects review decisions made during the current app session.
    </p>

    <section className="grid min-w-0 grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6" aria-label={`Key metrics for ${periodLabel}`}>
      {metricCards.map(({ label, value, detail, icon: Icon, tone }) => <Card className="min-w-0" key={label}>
        <div className="flex min-w-0 items-start justify-between gap-2">
          <h2 className="m-0 text-xs font-semibold leading-snug text-fg-secondary [overflow-wrap:anywhere]">{label}</h2>
          <Icon className={`shrink-0 ${tone}`} size={17} aria-hidden="true" />
        </div>
        <p className="mb-1 mt-3 text-xl font-semibold tracking-tight text-fg-primary [overflow-wrap:anywhere]">{value}</p>
        <p className="m-0 text-[10px] leading-snug text-fg-muted [overflow-wrap:anywhere]">{detail}</p>
      </Card>)}
    </section>

    <ExecutionTrendChart buckets={data.trends} periodLabel={periodLabel} />

    <section className="grid min-w-0 gap-4 xl:grid-cols-2" aria-label="Workflow and exception insights">
      <WorkflowInsights workflows={data.workflows} />
      <ExceptionInsights data={data} />
    </section>

    <Card title="Performance insights" description="Plain-English observations calculated from the records in the selected period.">
      <ul className="m-0 grid list-disc gap-3 pl-5 text-sm leading-relaxed text-fg-secondary marker:text-fg-brand">
        {data.insights.map((insight) => <li className="[overflow-wrap:anywhere]" key={insight}>{insight}</li>)}
      </ul>
    </Card>
  </div>
}
