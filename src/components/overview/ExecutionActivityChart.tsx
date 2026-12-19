import { useId } from 'react'
import { Card } from '../ui'
import type { ExecutionBucket } from '../../types/overview'

interface ExecutionActivityChartProps {
  buckets: ExecutionBucket[]
  rangeLabel: string
}

const series = [
  { key: 'successful', label: 'Successful', color: '#23865f' },
  { key: 'failed', label: 'Failed', color: '#c84d46' },
  { key: 'needsReview', label: 'Needs review', color: '#bd8617' },
] as const

export function ExecutionActivityChart({ buckets, rangeLabel }: ExecutionActivityChartProps) {
  const id = useId()
  const titleId = `${id}-title`
  const summaryId = `${id}-summary`
  const largestBucket = Math.max(...buckets.map((bucket) => bucket.successful + bucket.failed + bucket.needsReview))
  const axisMax = Math.ceil(largestBucket / 100) * 100
  const barWidth = Math.min(7, 56 / buckets.length)
  const ticks = [axisMax, Math.round(axisMax / 2), 0]
  const bucketDescription = rangeLabel === 'the last 30 days'
    ? 'Dates mark the start of each five-day bucket.'
    : rangeLabel === 'the last 7 days'
      ? 'Each bucket represents one day.'
      : 'Each bucket represents four hours.'

  return (
    <Card title="Execution activity" description={`Workflow outcomes across ${rangeLabel}. ${bucketDescription} Review bars count runs routed for review; the Needs review metric shows the open backlog. Focus or hover a bar for its exact count.`} className="overview-section-card">
      <figure className="overview-chart" aria-labelledby={titleId}>
        <figcaption id={titleId} className="overview-sr-only">Successful, failed, and review-required executions over {rangeLabel}</figcaption>
        <p className="overview-sr-only" id={summaryId}>Each time bucket is divided into successful executions, failed executions, and executions requiring human review. Failed executions and review-required executions are separate outcomes.</p>
        <div className="overview-chart__plot-row">
          <div className="overview-chart__axis" aria-hidden="true">
            {ticks.map((tick) => <span key={tick}>{tick.toLocaleString()}</span>)}
          </div>
          <svg className="overview-chart__svg" viewBox="0 0 100 100" preserveAspectRatio="none" role="group" aria-labelledby={titleId} aria-describedby={summaryId}>
            {[6, 50, 94].map((y) => <line key={y} x1="0" x2="100" y1={y} y2={y} className="overview-chart__gridline" />)}
            {buckets.flatMap((bucket, index) => {
              const center = ((index + 0.5) / buckets.length) * 100
              let accumulated = 0
              return series.map((item) => {
                const value = bucket[item.key]
                const height = (value / axisMax) * 88
                const y = 94 - ((accumulated + value) / axisMax) * 88
                accumulated += value
                const label = `${bucket.label}: ${value.toLocaleString()} ${item.label.toLowerCase()} executions`
                return (
                  <rect
                    key={`${bucket.label}-${item.key}`}
                    x={center - barWidth / 2}
                    y={y}
                    width={barWidth}
                    height={height}
                    fill={item.color}
                    className="overview-chart__bar"
                    tabIndex={0}
                    role="graphics-symbol"
                    aria-label={label}
                  ><title>{label}</title></rect>
                )
              })
            })}
          </svg>
        </div>
        <div className="overview-chart__labels" style={{ gridTemplateColumns: `repeat(${buckets.length}, minmax(0, 1fr))` }} aria-hidden="true">
          {buckets.map((bucket) => <span key={bucket.label}>{bucket.label}</span>)}
        </div>
      </figure>
      <div className="overview-chart__legend" aria-label="Chart legend">
        {series.map((item) => <span key={item.key}><i style={{ backgroundColor: item.color }} />{item.label}</span>)}
      </div>
    </Card>
  )
}
