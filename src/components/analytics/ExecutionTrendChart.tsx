import { Card } from '../ui'
import type { AnalyticsTrendBucket } from '../../types/analytics'

const series = [
  { key: 'successful', label: 'Successful', color: 'bg-fg-success' },
  { key: 'failed', label: 'Failed', color: 'bg-fg-error' },
  { key: 'needsReview', label: 'Needs review', color: 'bg-fg-warning' },
  { key: 'running', label: 'Running', color: 'bg-fg-info' },
] as const

export function ExecutionTrendChart({ buckets, periodLabel }: { buckets: AnalyticsTrendBucket[]; periodLabel: string }) {
  const maximum = Math.max(1, ...buckets.map((bucket) => bucket.successful + bucket.failed + bucket.needsReview + bucket.running))
  const total = buckets.reduce((sum, bucket) => sum + bucket.successful + bucket.failed + bucket.needsReview + bucket.running, 0)
  const bucketDescription = periodLabel === 'last 7 days'
    ? 'Each bar represents one day.'
    : periodLabel === 'last 30 days'
      ? 'Each bar represents five days.'
      : periodLabel === 'last 90 days'
        ? 'Each bar represents fifteen days.'
        : 'The available sample timeline is split into six time windows.'

  return <Card title="Execution trends" description={`Recorded execution outcomes during ${periodLabel}. ${bucketDescription} Bars show successful, failed, review-required, and currently running executions.`}>
    {total === 0 ? <p className="m-0 py-10 text-center text-sm text-fg-muted">No execution records are available for this period.</p> : <>
      <div className="relative mt-4 h-52 min-w-0" role="img" aria-label={`Execution outcome trends for ${periodLabel}. ${total} recorded outcomes across ${buckets.length} time buckets.`}>
        <div className="absolute inset-x-0 top-0 flex h-full flex-col justify-between" aria-hidden="true"><span className="border-t border-fg-border" /><span className="border-t border-fg-border" /><span className="border-t border-fg-border" /></div>
        <div className="relative z-[1] flex h-full items-end justify-around gap-1 px-2">
          {buckets.map((bucket, index) => <div className="flex h-full min-w-0 flex-1 items-end justify-center" key={`${bucket.label}-${index}`} title={`${bucket.label}: ${bucket.successful} successful, ${bucket.failed} failed, ${bucket.needsReview} needing review, ${bucket.running} running`}>
            <div className="flex h-full w-full max-w-10 flex-col justify-end overflow-hidden rounded-t-md">
              {series.map((item) => {
                const value = bucket[item.key]
                return value > 0 ? <span className={`${item.color} block min-h-0.5 w-full`} key={item.key} style={{ height: `${(value / maximum) * 100}%` }} /> : null
              })}
            </div>
          </div>)}
        </div>
      </div>
      <ul className="sr-only">
        {buckets.map((bucket, index) => <li key={`${bucket.label}-details-${index}`}>{bucket.label}: {bucket.successful} successful, {bucket.failed} failed, {bucket.needsReview} needing review, {bucket.running} running.</li>)}
      </ul>
      <div className="mt-2 grid gap-1 text-center text-[10px] text-fg-muted" style={{ gridTemplateColumns: `repeat(${buckets.length}, minmax(0, 1fr))` }} aria-hidden="true">
        {buckets.map((bucket, index) => <span className="min-w-0 break-words" key={`${bucket.label}-${index}`}>{bucket.label}</span>)}
      </div>
      <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-fg-secondary" aria-label="Chart legend">
        {series.map((item) => <span className="inline-flex items-center gap-2" key={item.key}><i className={`size-2 rounded-sm ${item.color}`} />{item.label}</span>)}
      </div>
    </>}
  </Card>
}
