import { exceptionRecords } from './exceptions'
import { executionRecords } from './executions'
import type { ExceptionReviewResult } from '../types/review'
import type { AnalyticsRange, AnalyticsSnapshot, AnalyticsTrendBucket, WorkflowInsight } from '../types/analytics'
import type { ExceptionSeverity, ExceptionStatus } from '../types/exceptions'
import type { ExecutionRecord, ExecutionStatus } from '../types/executions'

export const analyticsRanges: { value: AnalyticsRange; label: string }[] = [
  { value: '7d', label: 'Last 7 days' },
  { value: '30d', label: 'Last 30 days' },
  { value: '90d', label: 'Last 90 days' },
  { value: 'all', label: 'All time' },
]

const executionStatuses: ExecutionStatus[] = ['Successful', 'Failed', 'Needs review', 'Running']
const exceptionSeverities: ExceptionSeverity[] = ['Critical', 'High', 'Medium', 'Low']
const exceptionStatuses: ExceptionStatus[] = ['Open', 'In Review', 'Resolved', 'Rejected']
const daysByRange: Record<Exclude<AnalyticsRange, 'all'>, number> = { '7d': 7, '30d': 30, '90d': 90 }

function isWithinRange(date: string, range: AnalyticsRange, now: number) {
  return range === 'all' || new Date(date).getTime() >= now - daysByRange[range] * 86_400_000
}

function getExceptionStatus(exception: { id: string; status: ExceptionStatus }, reviews: Record<string, ExceptionReviewResult>): ExceptionStatus {
  const review = reviews[exception.id]
  if (!review) return exception.status
  return review.decision === 'Approved' ? 'Resolved' : 'Rejected'
}

function makeTrendBuckets(range: AnalyticsRange, now: number, executions: ExecutionRecord[]): AnalyticsTrendBucket[] {
  const count = range === '7d' ? 7 : 6
  const rangeStart = range === 'all'
    ? (executions.length ? Math.min(...executions.map((record) => new Date(record.startedAt).getTime())) : now - count * 86_400_000)
    : now - daysByRange[range] * 86_400_000
  const duration = now - rangeStart
  const labels = Array.from({ length: count }, (_, index) => {
    const start = rangeStart + (duration * index) / count
    return range === 'all'
      ? new Date(start).toLocaleTimeString('en-US', { hour: 'numeric' })
      : new Date(start).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  })
  const buckets = labels.map((label) => ({ label, successful: 0, failed: 0, needsReview: 0, running: 0 }))

  for (const execution of executions) {
    const time = new Date(execution.startedAt).getTime()
    const index = Math.min(count - 1, Math.max(0, Math.floor(((time - rangeStart) / Math.max(duration, 1)) * count)))
    const bucket = buckets[index]
    if (execution.status === 'Successful') bucket.successful += 1
    if (execution.status === 'Failed') bucket.failed += 1
    if (execution.status === 'Needs review') bucket.needsReview += 1
    if (execution.status === 'Running') bucket.running += 1
  }
  return buckets
}

function summarizeWorkflows(executions: ExecutionRecord[]): WorkflowInsight[] {
  const byWorkflow = new Map<string, WorkflowInsight>()
  for (const execution of executions) {
    const workflow = byWorkflow.get(execution.workflowId) ?? {
      id: execution.workflowId,
      name: execution.workflowName,
      total: 0,
      successful: 0,
      failed: 0,
      needsReview: 0,
      running: 0,
      successRate: 0,
      averageDurationMs: null,
    }
    workflow.total += 1
    if (execution.status === 'Successful') workflow.successful += 1
    if (execution.status === 'Failed') workflow.failed += 1
    if (execution.status === 'Needs review') workflow.needsReview += 1
    if (execution.status === 'Running') workflow.running += 1
    byWorkflow.set(execution.workflowId, workflow)
  }

  for (const workflow of byWorkflow.values()) {
    const completed = executions.filter((item) => item.workflowId === workflow.id && item.durationMs !== null)
    const durations = completed.map((item) => item.durationMs as number)
    const completedCount = workflow.total - workflow.running
    workflow.successRate = completedCount === 0 ? 0 : (workflow.successful / completedCount) * 100
    workflow.averageDurationMs = durations.length ? durations.reduce((sum, duration) => sum + duration, 0) / durations.length : null
  }
  return [...byWorkflow.values()].sort((first, second) => first.successRate - second.successRate)
}

export function buildAnalytics(range: AnalyticsRange, reviews: Record<string, ExceptionReviewResult>, now = Date.now()): AnalyticsSnapshot {
  const executions = executionRecords.filter((record) => isWithinRange(record.startedAt, range, now))
  const exceptions = exceptionRecords.filter((record) => isWithinRange(record.detectedAt, range, now))
  const executionsByStatus = Object.fromEntries(executionStatuses.map((status) => [status, 0])) as Record<ExecutionStatus, number>
  const exceptionsBySeverity = Object.fromEntries(exceptionSeverities.map((severity) => [severity, 0])) as Record<ExceptionSeverity, number>
  const exceptionsByStatus = Object.fromEntries(exceptionStatuses.map((status) => [status, 0])) as Record<ExceptionStatus, number>

  for (const execution of executions) executionsByStatus[execution.status] += 1
  for (const exception of exceptions) {
    exceptionsBySeverity[exception.severity] += 1
    exceptionsByStatus[getExceptionStatus(exception, reviews)] += 1
  }

  const reviewed = exceptions.flatMap((exception) => reviews[exception.id] ? [reviews[exception.id]] : [])
  const reviewedIds = new Set([
    ...exceptions.filter((exception) => exception.status === 'Resolved' || exception.status === 'Rejected').map((exception) => exception.id),
    ...reviewed.map((review) => review.exceptionId),
  ])
  const completedDurations = executions.flatMap((execution) => execution.durationMs === null ? [] : [execution.durationMs])
  const totalExecutions = executions.length
  const successfulExecutions = executionsByStatus.Successful
  const failedExecutions = executionsByStatus.Failed
  const completedExecutions = totalExecutions - executionsByStatus.Running
  const pendingExceptions = exceptions.filter((exception) => {
    const status = getExceptionStatus(exception, reviews)
    return status === 'Open' || status === 'In Review'
  }).length
  const workflows = summarizeWorkflows(executions)
  const coverageTimestamps = [
    ...executions.map((record) => new Date(record.startedAt).getTime()),
    ...exceptions.map((record) => new Date(record.detectedAt).getTime()),
  ]
  const dataCoverageDays = coverageTimestamps.length ? Math.max(1, Math.ceil((now - Math.min(...coverageTimestamps)) / 86_400_000)) : 0

  const highestFailureRate = [...workflows].sort((a, b) => (b.total > b.running ? b.failed / (b.total - b.running) : 0) - (a.total > a.running ? a.failed / (a.total - a.running) : 0))[0]
  const exceptionTotals = new Map<string, { name: string; count: number }>()
  for (const exception of exceptions) {
    const current = exceptionTotals.get(exception.workflowId) ?? { name: exception.workflowName, count: 0 }
    current.count += 1
    exceptionTotals.set(exception.workflowId, current)
  }
  const mostExceptions = [...exceptionTotals.entries()].sort((first, second) => second[1].count - first[1].count)[0]
  const longestWorkflow = [...workflows].filter((workflow) => workflow.averageDurationMs !== null)
    .sort((a, b) => (b.averageDurationMs ?? 0) - (a.averageDurationMs ?? 0))[0]
  const insights = [
    highestFailureRate?.total ? `${highestFailureRate.name} has the highest failure rate (${((highestFailureRate.failed / Math.max(1, highestFailureRate.total - highestFailureRate.running)) * 100).toFixed(1)}%).` : 'There is not enough execution data to compare failure rates.',
    mostExceptions ? `${mostExceptions[1].name} has the most exceptions (${mostExceptions[1].count}).` : 'There are no exceptions in this period.',
    `${pendingExceptions} ${pendingExceptions === 1 ? 'exception is' : 'exceptions are'} still waiting for a decision.`,
    longestWorkflow ? `${longestWorkflow.name} has the longest average duration (${(longestWorkflow.averageDurationMs! / 1000).toFixed(1)} seconds).` : 'There is not enough duration data to compare workflows.',
  ]

  return {
    totalExecutions,
    successfulExecutions,
    failedExecutions,
    successRate: completedExecutions ? (successfulExecutions / completedExecutions) * 100 : 0,
    pendingExceptions,
    exceptionResolutionRate: exceptions.length ? (reviewedIds.size / exceptions.length) * 100 : 0,
    averageDurationMs: completedDurations.length ? completedDurations.reduce((sum, duration) => sum + duration, 0) / completedDurations.length : null,
    runningExecutions: executionsByStatus.Running,
    executionsByStatus,
    trends: makeTrendBuckets(range, now, executions),
    workflows,
    exceptionsBySeverity,
    exceptionsByStatus,
    approvedReviews: reviewed.filter((review) => review.decision === 'Approved').length,
    rejectedReviews: reviewed.filter((review) => review.decision === 'Rejected').length,
    reviewedExceptions: reviewedIds.size,
    exceptionCount: exceptions.length,
    dataCoverageDays,
    insights,
  }
}
