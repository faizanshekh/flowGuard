import { exceptionRecords } from './exceptions'
import type { ExceptionWorkflowId } from '../types/exceptions'
import type { ExecutionRecord, ExecutionStatus } from '../types/executions'

const now = Date.now()
const workflowNames: Record<ExceptionWorkflowId, string> = {
  'customer-support': 'Customer Support Automation',
  'invoice-processing': 'Invoice Processing',
  'order-classification': 'Order Classification',
  'refund-handling': 'Refund Request Handling',
}

const stepsByWorkflow: Record<ExceptionWorkflowId, [string, string, string]> = {
  'customer-support': ['Read customer message', 'Prepare a response', 'Check response'],
  'invoice-processing': ['Read invoice', 'Extract invoice details', 'Check extracted details'],
  'order-classification': ['Read order details', 'Match order category', 'Check category match'],
  'refund-handling': ['Read refund request', 'Check order and payment', 'Check refund result'],
}

const exceptionExecutions: ExecutionRecord[] = exceptionRecords.map((exception, index) => {
  const startedAt = new Date(exception.detectedAt)
  const durationMs = 1200 + (index % 7) * 840
  const [first, second, third] = stepsByWorkflow[exception.workflowId]
  return {
    id: exception.executionId,
    workflowId: exception.workflowId,
    workflowName: exception.workflowName,
    status: 'Needs review',
    startedAt: startedAt.toISOString(),
    completedAt: new Date(startedAt.getTime() + durationMs).toISOString(),
    durationMs,
    stepCount: 3,
    relatedExceptionId: exception.id,
    summary: exception.description,
    steps: [
      { id: 'input', name: first, description: 'The workflow received and prepared the input.', status: 'Successful', durationMs: Math.round(durationMs * 0.2), output: 'Input received.' },
      { id: 'process', name: second, description: 'The workflow applied its usual steps to the request.', status: 'Successful', durationMs: Math.round(durationMs * 0.55), output: 'A result was prepared.' },
      { id: 'check', name: third, description: exception.description, status: 'Needs review', durationMs: durationMs - Math.round(durationMs * 0.75), output: 'The result was sent for a person to check.' },
    ],
  }
})

interface StandaloneExecutionSeed {
  id: string
  workflowId: ExceptionWorkflowId
  status: ExecutionStatus
  minutesAgo: number
  durationMs: number | null
  summary: string
}

const standaloneSeeds: StandaloneExecutionSeed[] = [
  { id: 'RUN-90008', workflowId: 'order-classification', status: 'Successful', minutesAgo: 4, durationMs: 1740, summary: 'The order was placed in a matching category.' },
  { id: 'RUN-90007', workflowId: 'invoice-processing', status: 'Failed', minutesAgo: 13, durationMs: 2980, summary: 'The invoice could not be read because the file was damaged.' },
  { id: 'RUN-90006', workflowId: 'customer-support', status: 'Successful', minutesAgo: 29, durationMs: 2230, summary: 'A response was prepared successfully.' },
  { id: 'RUN-90005', workflowId: 'refund-handling', status: 'Running', minutesAgo: 1, durationMs: null, summary: 'The workflow is still checking the order and payment details.' },
  { id: 'RUN-90004', workflowId: 'invoice-processing', status: 'Successful', minutesAgo: 42, durationMs: 4310, summary: 'Invoice details were read and checked.' },
  { id: 'RUN-90003', workflowId: 'customer-support', status: 'Failed', minutesAgo: 67, durationMs: 1940, summary: 'The workflow could not load the customer order.' },
  { id: 'RUN-90002', workflowId: 'refund-handling', status: 'Successful', minutesAgo: 95, durationMs: 3680, summary: 'The request matched an eligible order.' },
  { id: 'RUN-90001', workflowId: 'order-classification', status: 'Successful', minutesAgo: 130, durationMs: 1560, summary: 'The order was placed in a matching category.' },
]

const standaloneExecutions: ExecutionRecord[] = standaloneSeeds.map((seed) => {
  const startedAt = new Date(now - seed.minutesAgo * 60_000)
  const finished = seed.status !== 'Running'
  const statusStep = seed.status === 'Failed' ? 'Failed' : seed.status === 'Running' ? 'Running' : 'Successful'
  return {
    id: seed.id,
    workflowId: seed.workflowId,
    workflowName: workflowNames[seed.workflowId],
    status: seed.status,
    startedAt: startedAt.toISOString(),
    completedAt: finished && seed.durationMs !== null ? new Date(startedAt.getTime() + seed.durationMs).toISOString() : null,
    durationMs: seed.durationMs,
    stepCount: 3,
    relatedExceptionId: null,
    summary: seed.summary,
    steps: [
      { id: 'input', name: 'Receive input', description: 'The workflow received the request.', status: 'Successful', durationMs: 420, output: 'Input received.' },
      { id: 'process', name: 'Process request', description: 'The workflow handled the request.', status: statusStep, durationMs: seed.durationMs === null ? null : Math.round(seed.durationMs * 0.7), output: seed.status === 'Failed' ? seed.summary : seed.status === 'Running' ? 'Still in progress.' : 'Request processed.' },
      { id: 'finish', name: 'Check result', description: 'The workflow checked the result.', status: seed.status === 'Failed' ? 'Skipped' : seed.status === 'Running' ? 'Running' : 'Successful', durationMs: seed.durationMs === null ? null : Math.round(seed.durationMs * 0.3), output: seed.status === 'Failed' ? 'Skipped because an earlier step failed.' : seed.status === 'Running' ? 'Waiting for the previous step.' : 'Result checked.' },
    ],
  }
})

export const executionRecords: ExecutionRecord[] = [...standaloneExecutions, ...exceptionExecutions]
export const executionWorkflows = Object.entries(workflowNames).map(([value, label]) => ({ value, label }))
