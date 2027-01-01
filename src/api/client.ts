import type {
  ApiException,
  ApiExceptionDetail,
  ApiAuditEvent,
  ApiExecutionDetail,
  ApiExecutionSummary,
  ApiPage,
  ApiReviewDecision,
  ApiWorkflow,
  ListQuery,
  SaveExceptionReviewInput,
  SaveExceptionReviewResponse,
} from './types'
import type { ExceptionRecord } from '../types/exceptions'
import type { ExecutionRecord } from '../types/executions'

// Vite exposes this setting to the browser; the default points to the local API.
const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:4000/api/v1')
  .replace(/\/+$/, '')

export class ApiRequestError extends Error {
  readonly status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'ApiRequestError'
    this.status = status
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

// API data starts as unknown, so check each value before using it in the app.
function requiredString(value: unknown, field: string): string {
  if (typeof value !== 'string') {
    throw new Error(`The API returned an invalid "${field}" value.`)
  }
  return value
}

function nullableString(value: unknown, field: string): string | null {
  if (value === null || typeof value === 'string') {
    return value
  }
  throw new Error(`The API returned an invalid "${field}" value.`)
}

function requiredNumber(value: unknown, field: string): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new Error(`The API returned an invalid "${field}" value.`)
  }
  return value
}

function nullableNumber(value: unknown, field: string): number | null {
  if (value === null || (typeof value === 'number' && Number.isFinite(value))) {
    return value
  }
  throw new Error(`The API returned an invalid "${field}" value.`)
}

function requiredBoolean(value: unknown, field: string): boolean {
  if (typeof value !== 'boolean') {
    throw new Error(`The API returned an invalid "${field}" value.`)
  }
  return value
}

const executionStatuses = ['Successful', 'Failed', 'Needs review', 'Running'] as const
const stepStatuses = ['Successful', 'Failed', 'Needs review', 'Running', 'Skipped'] as const
const exceptionStatuses = ['Open', 'In Review', 'Resolved', 'Rejected'] as const
const severities = ['Critical', 'High', 'Medium', 'Low'] as const
const auditEventTypes = ['ReviewApproved', 'ReviewRejected'] as const

function oneOf<Value extends string>(
  value: unknown,
  values: readonly Value[],
  field: string,
): Value {
  // Status and severity values must match the options the frontend understands.
  if (typeof value !== 'string' || !values.includes(value as Value)) {
    throw new Error(`The API returned an unsupported "${field}" value.`)
  }
  return value as Value
}

function parseWorkflow(value: unknown): ApiWorkflow {
  if (!isRecord(value)) throw new Error('The API returned an invalid workflow.')
  const workflow: ApiWorkflow = {
    id: requiredString(value.id, 'workflow id'),
    name: requiredString(value.name, 'workflow name'),
    description: requiredString(value.description, 'workflow description'),
  }
  if (value.monitoringEnabled !== undefined) {
    workflow.monitoringEnabled = requiredBoolean(value.monitoringEnabled, 'monitoringEnabled')
  }
  if (value.createdAt !== undefined) workflow.createdAt = requiredString(value.createdAt, 'createdAt')
  if (value.updatedAt !== undefined) workflow.updatedAt = requiredString(value.updatedAt, 'updatedAt')
  return workflow
}

function parseExecutionStep(value: unknown): ExecutionRecord['steps'][number] {
  if (!isRecord(value)) throw new Error('The API returned an invalid execution step.')
  return {
    id: requiredString(value.id, 'step id'),
    name: requiredString(value.name, 'step name'),
    description: requiredString(value.description, 'step description'),
    status: oneOf(value.status, stepStatuses, 'step status'),
    durationMs: nullableNumber(value.durationMs, 'step duration'),
    output: value.output === undefined ? undefined : nullableString(value.output, 'step output') ?? undefined,
  }
}

function parseExecutionSummary(value: unknown): ApiExecutionSummary {
  if (!isRecord(value)) throw new Error('The API returned an invalid execution.')
  return {
    id: requiredString(value.id, 'execution id'),
    workflowId: requiredString(value.workflowId, 'workflow id'),
    workflowName: requiredString(value.workflowName, 'workflow name'),
    status: oneOf(value.status, executionStatuses, 'execution status'),
    startedAt: requiredString(value.startedAt, 'startedAt'),
    completedAt: nullableString(value.completedAt, 'completedAt'),
    durationMs: nullableNumber(value.durationMs, 'durationMs'),
    stepCount: requiredNumber(value.stepCount, 'stepCount'),
    relatedExceptionId: nullableString(value.relatedExceptionId, 'relatedExceptionId'),
    summary: requiredString(value.summary, 'summary'),
  }
}

function parseException(value: unknown): ApiException {
  if (!isRecord(value)) throw new Error('The API returned an invalid exception.')
  return {
    id: requiredString(value.id, 'exception id'),
    title: requiredString(value.title, 'exception title'),
    description: requiredString(value.description, 'exception description'),
    workflowId: requiredString(value.workflowId, 'workflow id') as ExceptionRecord['workflowId'],
    workflowName: requiredString(value.workflowName, 'workflow name'),
    severity: oneOf(value.severity, severities, 'exception severity'),
    status: oneOf(value.status, exceptionStatuses, 'exception status'),
    assignedReviewer: nullableString(value.assignedReviewer, 'assignedReviewer'),
    detectedAt: requiredString(value.detectedAt, 'detectedAt'),
    resolvedAt: nullableString(value.resolvedAt, 'resolvedAt'),
    confidenceScore: requiredNumber(value.confidenceScore, 'confidenceScore'),
    executionId: requiredString(value.executionId, 'execution id'),
    customerMessage: requiredString(value.customerMessage, 'customerMessage'),
    aiResponse: requiredString(value.aiResponse, 'aiResponse'),
  }
}

async function readJson(url: string, signal?: AbortSignal, options: RequestInit = {}): Promise<unknown> {
  let response: Response
  try {
    response = await fetch(url, {
      ...options,
      signal,
      headers: {
        Accept: 'application/json',
        ...(options.body === undefined ? {} : { 'Content-Type': 'application/json' }),
      },
    })
  } catch (error) {
    // A page change can cancel a request; that is not a backend connection error.
    if (error instanceof DOMException && error.name === 'AbortError') throw error
    throw new ApiRequestError(
      `Could not reach the FlowGuard API at ${apiBaseUrl}. Check that the backend is running.`,
      0,
    )
  }

  const contentType = response.headers.get('content-type') ?? ''
  let body: unknown
  if (contentType.includes('application/json')) {
    try {
      body = await response.json()
    } catch {
      throw new ApiRequestError('The FlowGuard API returned invalid JSON.', response.status)
    }
  }

  if (!response.ok) {
    const message =
      isRecord(body) && typeof body.message === 'string'
        ? body.message
        : `The FlowGuard API request failed with HTTP ${response.status}.`
    throw new ApiRequestError(message, response.status)
  }

  if (!contentType.includes('application/json')) {
    throw new ApiRequestError('The FlowGuard API did not return JSON.', response.status)
  }
  return body
}

function parsePage<T>(body: unknown, parseItem: (item: unknown) => T): ApiPage<T> {
  if (!isRecord(body) || !Array.isArray(body.data) || !isRecord(body.pagination)) {
    throw new ApiRequestError('The FlowGuard API returned an invalid list response.', 502)
  }
  const pagination = body.pagination
  return {
    data: body.data.map(parseItem),
    pagination: {
      total: requiredNumber(pagination.total, 'pagination total'),
      page: requiredNumber(pagination.page, 'pagination page'),
      pageSize: requiredNumber(pagination.pageSize, 'pagination pageSize'),
      totalPages: requiredNumber(pagination.totalPages, 'pagination totalPages'),
    },
  }
}

// List and detail routes wrap their records in a "data" property.
function parseDetail<T>(body: unknown, parseItem: (item: unknown) => T): T {
  if (!isRecord(body) || !isRecord(body.data)) {
    throw new ApiRequestError('The FlowGuard API returned an invalid detail response.', 502)
  }
  return parseItem(body.data)
}

function parseReviewDecision(value: unknown): ApiReviewDecision {
  if (!isRecord(value)) throw new Error('The API returned an invalid review decision.')
  return {
    decision: oneOf(value.decision, ['Approved', 'Rejected'] as const, 'review decision'),
    correctedResponse: requiredString(value.correctedResponse, 'correctedResponse'),
    reviewerNotes: requiredString(value.reviewerNotes, 'reviewerNotes'),
    reviewerName: requiredString(value.reviewerName, 'reviewerName'),
    reviewedAt: requiredString(value.reviewedAt, 'reviewedAt'),
  }
}

function parseAuditEvent(value: unknown): ApiAuditEvent {
  if (!isRecord(value) || !isRecord(value.exception) || !isRecord(value.workflow) || !isRecord(value.execution)) {
    throw new Error('The API returned an invalid audit event.')
  }

  return {
    id: requiredString(value.id, 'audit event id'),
    eventType: oneOf(value.eventType, auditEventTypes, 'audit event type'),
    decision: oneOf(value.decision, ['Approved', 'Rejected'] as const, 'review decision'),
    previousStatus: oneOf(value.previousStatus, exceptionStatuses, 'previous exception status'),
    resultingStatus: oneOf(value.resultingStatus, exceptionStatuses, 'resulting exception status'),
    reviewerName: requiredString(value.reviewerName, 'reviewer name'),
    reviewerNotes: requiredString(value.reviewerNotes, 'reviewer notes'),
    correctedResponse: requiredString(value.correctedResponse, 'corrected response'),
    createdAt: requiredString(value.createdAt, 'audit event time'),
    exception: {
      id: requiredString(value.exception.id, 'exception id'),
      title: requiredString(value.exception.title, 'exception title'),
    },
    workflow: {
      id: requiredString(value.workflow.id, 'workflow id'),
      name: requiredString(value.workflow.name, 'workflow name'),
    },
    execution: {
      id: requiredString(value.execution.id, 'execution id'),
    },
  }
}

function buildUrl(path: string, query?: ListQuery): string {
  const url = new URL(`${apiBaseUrl}${path}`)
  if (query) {
    // Add only filters that have a value, so unused controls are not sent to the API.
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== '') url.searchParams.set(key, String(value))
    }
  }
  return url.toString()
}

export async function getWorkflows(
  query: ListQuery = {},
  signal?: AbortSignal,
): Promise<ApiPage<ApiWorkflow>> {
  const body = await readJson(buildUrl('/workflows', query), signal)
  return parsePage(body, parseWorkflow)
}

export async function getWorkflow(id: string, signal?: AbortSignal): Promise<ApiWorkflow> {
  const body = await readJson(`${apiBaseUrl}/workflows/${encodeURIComponent(id)}`, signal)
  return parseDetail(body, parseWorkflow)
}

export async function getExecutions(
  query: ListQuery = {},
  signal?: AbortSignal,
): Promise<ApiPage<ApiExecutionSummary>> {
  const body = await readJson(buildUrl('/executions', query), signal)
  return parsePage(body, parseExecutionSummary)
}

export async function getExecution(id: string, signal?: AbortSignal): Promise<ApiExecutionDetail> {
  // Public IDs are used in URLs; internal database IDs stay on the server.
  const body = await readJson(`${apiBaseUrl}/executions/${encodeURIComponent(id)}`, signal)
  return parseDetail(body, (value) => {
    if (!isRecord(value) || !Array.isArray(value.steps)) {
      throw new ApiRequestError('The API returned invalid execution details.', 502)
    }
    const summary = parseExecutionSummary(value)
    let relatedException: ApiExecutionDetail['relatedException'] = null
    if (value.relatedException !== null) {
      if (!isRecord(value.relatedException)) {
        throw new ApiRequestError('The API returned an invalid related exception.', 502)
      }
      relatedException = {
        id: requiredString(value.relatedException.id, 'related exception id'),
        title: requiredString(value.relatedException.title, 'related exception title'),
        status: oneOf(value.relatedException.status, exceptionStatuses, 'exception status'),
        severity: oneOf(value.relatedException.severity, severities, 'exception severity'),
      }
    }
    return {
      ...summary,
      workflow: parseWorkflow(value.workflow),
      relatedException,
      steps: value.steps.map(parseExecutionStep),
    }
  })
}

export async function getExceptions(
  query: ListQuery = {},
  signal?: AbortSignal,
): Promise<ApiPage<ApiException>> {
  const body = await readJson(buildUrl('/exceptions', query), signal)
  return parsePage(body, parseException)
}

export async function getAuditEvents(
  query: ListQuery = {},
  signal?: AbortSignal,
): Promise<ApiPage<ApiAuditEvent>> {
  const body = await readJson(buildUrl('/audit-events', query), signal)
  return parsePage(body, parseAuditEvent)
}

export async function getException(id: string, signal?: AbortSignal): Promise<ApiExceptionDetail> {
  const body = await readJson(`${apiBaseUrl}/exceptions/${encodeURIComponent(id)}`, signal)
  return parseDetail(body, (value) => {
    if (!isRecord(value) || !isRecord(value.execution) || !Array.isArray(value.execution.steps)) {
      throw new ApiRequestError('The API returned invalid exception details.', 502)
    }
    const exception = parseException(value)
    if (!isRecord(value.reviewDecision) && value.reviewDecision !== null) {
      throw new ApiRequestError('The API returned an invalid review decision.', 502)
    }
    const reviewDecision = value.reviewDecision
    return {
      ...exception,
      workflow: parseWorkflow(value.workflow),
      execution: {
        // The exception detail response has steps but no step count or related-exception ID.
        // Derive those values from the response instead of asking the server for duplicates.
        id: requiredString(value.execution.id, 'execution id'),
        workflowId: requiredString(value.execution.workflowId, 'workflow id'),
        workflowName: requiredString(value.execution.workflowName, 'workflow name'),
        status: oneOf(value.execution.status, executionStatuses, 'execution status'),
        startedAt: requiredString(value.execution.startedAt, 'startedAt'),
        completedAt: nullableString(value.execution.completedAt, 'completedAt'),
        durationMs: nullableNumber(value.execution.durationMs, 'durationMs'),
        stepCount: value.execution.steps.length,
        relatedExceptionId: exception.id,
        summary: requiredString(value.execution.summary, 'summary'),
        steps: value.execution.steps.map(parseExecutionStep),
      },
      reviewDecision: reviewDecision === null ? null : parseReviewDecision(reviewDecision),
    }
  })
}

export async function saveExceptionReview(
  id: string,
  input: SaveExceptionReviewInput,
  signal?: AbortSignal,
): Promise<SaveExceptionReviewResponse> {
  const body = await readJson(
    `${apiBaseUrl}/exceptions/${encodeURIComponent(id)}/review`,
    signal,
    { method: 'PUT', body: JSON.stringify(input) },
  )

  return parseDetail(body, (value) => {
    if (!isRecord(value) || !isRecord(value.exception)) {
      throw new ApiRequestError('The API returned an invalid saved review.', 502)
    }

    return {
      exception: {
        id: requiredString(value.exception.id, 'exception id'),
        status: oneOf(value.exception.status, exceptionStatuses, 'exception status'),
        assignedReviewer: nullableString(value.exception.assignedReviewer, 'assignedReviewer'),
        resolvedAt: nullableString(value.exception.resolvedAt, 'resolvedAt'),
      },
      reviewDecision: parseReviewDecision(value.reviewDecision),
    }
  })
}
