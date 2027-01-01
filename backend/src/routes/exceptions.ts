import { Router } from 'express'
import {
  AuditEventType as PrismaAuditEventType,
  ExceptionStatus as PrismaExceptionStatus,
  ExecutionStatus as PrismaExecutionStatus,
  ExecutionStepStatus as PrismaExecutionStepStatus,
  ReviewDecisionType as PrismaReviewDecisionType,
} from '../generated/prisma/enums.js'
import type { Prisma } from '../generated/prisma/client.js'
import { HttpError } from '../middleware/httpError.js'
import { getDevelopmentWorkspaceId, getPrismaClient } from '../services/apiDatabase.js'
import { getPagination, parseListQuery, parseOptionalFilter, parseOptionalFilters } from '../validation/listQuery.js'

const exceptionStatuses = ['All', 'Open', 'In Review', 'Resolved', 'Rejected'] as const
const exceptionSeverities = ['All', 'Critical', 'High', 'Medium', 'Low'] as const
const reviewDecisions = ['Approved', 'Rejected'] as const
const exceptionStatusToPrisma = {
  Open: PrismaExceptionStatus.Open,
  'In Review': PrismaExceptionStatus.InReview,
  Resolved: PrismaExceptionStatus.Resolved,
  Rejected: PrismaExceptionStatus.Rejected,
}

interface ReviewInput {
  decision: (typeof reviewDecisions)[number]
  correctedResponse: string
  reviewerNotes: string
  reviewerName: string
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function readReviewText(value: unknown, field: string): string {
  if (typeof value !== 'string') {
    throw new HttpError(400, `"${field}" must be text.`)
  }
  return value.trim()
}

function parseReviewInput(value: unknown): ReviewInput {
  if (!isRecord(value)) {
    throw new HttpError(400, 'The request body must contain review details.')
  }

  const allowedFields = new Set(['decision', 'correctedResponse', 'reviewerNotes', 'reviewerName'])
  const unexpectedField = Object.keys(value).find((field) => !allowedFields.has(field))
  if (unexpectedField) {
    throw new HttpError(400, `Unknown review field "${unexpectedField}".`)
  }

  if (typeof value.decision !== 'string' || !reviewDecisions.includes(value.decision as ReviewInput['decision'])) {
    throw new HttpError(400, 'Decision must be "Approved" or "Rejected".')
  }

  const correctedResponse = readReviewText(value.correctedResponse, 'correctedResponse')
  const reviewerNotes = readReviewText(value.reviewerNotes, 'reviewerNotes')
  const reviewerName = readReviewText(value.reviewerName, 'reviewerName')

  if (value.decision === 'Approved' && correctedResponse.length === 0) {
    throw new HttpError(400, 'An approved review must include a corrected response.')
  }
  if (reviewerName.length === 0) {
    throw new HttpError(400, 'Reviewer name cannot be empty.')
  }
  if (reviewerName.length > 160) {
    throw new HttpError(400, 'Reviewer name must be 160 characters or fewer.')
  }

  return {
    decision: value.decision as ReviewInput['decision'],
    correctedResponse,
    reviewerNotes,
    reviewerName,
  }
}

function toPublicStatus(status: string) {
  if (status === PrismaExceptionStatus.InReview) return 'In Review'
  if (status === PrismaExecutionStatus.NeedsReview) return 'Needs review'
  return status
}

export const exceptionsRouter = Router()

exceptionsRouter.put('/:id/review', async (request, response) => {
  const input = parseReviewInput(request.body)
  const prisma = getPrismaClient()
  const workspaceId = await getDevelopmentWorkspaceId()
  const reviewedAt = new Date()

  const savedReview = await prisma.$transaction(async (transaction) => {
    const exception = await transaction.exception.findUnique({
      where: {
        workspaceId_publicId: {
          workspaceId,
          publicId: request.params.id,
        },
      },
      include: { reviewDecision: true },
    })

    if (!exception) {
      throw new HttpError(404, 'Exception not found.')
    }

    const canReview = exception.status === PrismaExceptionStatus.Open
      || exception.status === PrismaExceptionStatus.InReview
    if (!exception.reviewDecision && !canReview) {
      throw new HttpError(409, 'This exception is already closed and has no saved review to update.')
    }

    const decision = input.decision === 'Approved'
      ? PrismaReviewDecisionType.Approved
      : PrismaReviewDecisionType.Rejected
    const reviewDecision = await transaction.reviewDecision.upsert({
      where: { exceptionId: exception.id },
      create: {
        exceptionId: exception.id,
        decision,
        correctedResponse: input.correctedResponse,
        reviewerNotes: input.reviewerNotes,
        reviewerName: input.reviewerName,
        reviewedAt,
      },
      update: {
        decision,
        correctedResponse: input.correctedResponse,
        reviewerNotes: input.reviewerNotes,
        reviewerName: input.reviewerName,
        reviewedAt,
      },
    })

    const updatedException = await transaction.exception.update({
      where: { id: exception.id },
      data: {
        status: input.decision === 'Approved'
          ? PrismaExceptionStatus.Resolved
          : PrismaExceptionStatus.Rejected,
        assignedReviewer: input.reviewerName,
        resolvedAt: reviewedAt,
      },
    })

    // The current review is updated on re-review, so each action gets its own history row.
    await transaction.auditEvent.create({
      data: {
        workspaceId,
        exceptionId: exception.id,
        eventType: input.decision === 'Approved'
          ? PrismaAuditEventType.ReviewApproved
          : PrismaAuditEventType.ReviewRejected,
        previousStatus: exception.status,
        resultingStatus: updatedException.status,
        reviewerName: input.reviewerName,
        reviewerNotes: input.reviewerNotes,
        correctedResponse: input.correctedResponse,
        createdAt: reviewedAt,
      },
    })

    return { exception: updatedException, reviewDecision }
  })

  response.json({
    data: {
      exception: {
        id: savedReview.exception.publicId,
        status: toPublicStatus(savedReview.exception.status),
        assignedReviewer: savedReview.exception.assignedReviewer,
        resolvedAt: savedReview.exception.resolvedAt,
      },
      reviewDecision: {
        decision: savedReview.reviewDecision.decision,
        correctedResponse: savedReview.reviewDecision.correctedResponse,
        reviewerNotes: savedReview.reviewDecision.reviewerNotes,
        reviewerName: savedReview.reviewDecision.reviewerName,
        reviewedAt: savedReview.reviewDecision.reviewedAt,
      },
    },
  })
})

exceptionsRouter.get('/', async (request, response) => {
  const query = parseListQuery(
    request,
    ['status', 'workflow', 'severity', 'assignment', 'resolvedAfter'],
    ['detectedAt', 'severity', 'status'] as const,
    'detectedAt',
  )
  const selectedStatuses = parseOptionalFilters(query.params, 'status', exceptionStatuses)
  const selectedWorkflow = parseOptionalFilter(query.params, 'workflow')
  const selectedSeverity = parseOptionalFilter(query.params, 'severity', exceptionSeverities)
  const selectedAssignment = parseOptionalFilter(
    query.params,
    'assignment',
    ['All', 'Assigned', 'Unassigned'] as const,
  )
  const resolvedAfterValue = query.params.get('resolvedAfter')
  let resolvedAfter: Date | undefined
  if (resolvedAfterValue !== null) {
    if (!resolvedAfterValue.trim()) {
      throw new HttpError(400, 'Query parameter "resolvedAfter" cannot be empty.')
    }

    resolvedAfter = new Date(resolvedAfterValue)
    if (Number.isNaN(resolvedAfter.getTime())) {
      throw new HttpError(400, 'Query parameter "resolvedAfter" must be a valid date and time.')
    }
  }
  const statuses = selectedStatuses?.map((selectedStatus) => {
    if (selectedStatus === 'All') {
      throw new HttpError(400, 'The "All" status cannot be combined with other statuses.')
    }
    return exceptionStatusToPrisma[selectedStatus]
  })
  const workflow = selectedWorkflow === 'All' ? undefined : selectedWorkflow
  const severity = selectedSeverity === 'All' ? undefined : selectedSeverity
  const assignment = selectedAssignment === 'All' ? undefined : selectedAssignment
  const prisma = getPrismaClient()
  const workspaceId = await getDevelopmentWorkspaceId()
  // The database handles search, status, severity, workflow, and assignment filtering.
  const where = {
    workspaceId,
    ...(statuses ? { status: { in: statuses } } : {}),
    ...(workflow ? { workflow: { is: { publicId: workflow } } } : {}),
    ...(severity ? { severity } : {}),
    ...(assignment === 'Assigned'
      ? { assignedReviewer: { not: null } }
      : assignment === 'Unassigned'
        ? { assignedReviewer: null }
        : {}),
    ...(resolvedAfter ? { resolvedAt: { gte: resolvedAfter } } : {}),
    ...(query.search
      ? {
          OR: [
            { publicId: { contains: query.search, mode: 'insensitive' as const } },
            { title: { contains: query.search, mode: 'insensitive' as const } },
            { description: { contains: query.search, mode: 'insensitive' as const } },
            { workflow: { is: { name: { contains: query.search, mode: 'insensitive' as const } } } },
          ],
        }
      : {}),
  }
  const total = await prisma.exception.count({ where })
  const pagination = getPagination(total, query.page, query.pageSize)
  let orderBy: Prisma.ExceptionOrderByWithRelationInput
  if (query.sortBy === 'severity') {
    orderBy = { severity: query.sortOrder === 'asc' ? 'desc' : 'asc' }
  } else if (query.sortBy === 'status') {
    orderBy = { status: query.sortOrder === 'asc' ? 'desc' : 'asc' }
  } else {
    orderBy = { detectedAt: query.sortOrder }
  }
  const exceptions = await prisma.exception.findMany({
    where,
    include: { workflow: { select: { publicId: true, name: true } }, execution: { select: { publicId: true } } },
    orderBy: [orderBy, { publicId: 'asc' }],
    skip: pagination.skip,
    take: pagination.pageSize,
  })

  response.json({
    data: exceptions.map((exception) => ({
      id: exception.publicId,
      title: exception.title,
      description: exception.description,
      workflowId: exception.workflow.publicId,
      workflowName: exception.workflow.name,
      severity: exception.severity,
      status: toPublicStatus(exception.status),
      assignedReviewer: exception.assignedReviewer,
      detectedAt: exception.detectedAt,
      resolvedAt: exception.resolvedAt,
      confidenceScore: exception.confidenceScore.toNumber(),
      executionId: exception.execution.publicId,
      customerMessage: exception.originalCustomerMessage,
      aiResponse: exception.originalAiResponse,
    })),
    pagination: {
      total: pagination.total,
      page: pagination.page,
      pageSize: pagination.pageSize,
      totalPages: pagination.totalPages,
    },
  })
})

exceptionsRouter.get('/:id', async (request, response) => {
  const prisma = getPrismaClient()
  const workspaceId = await getDevelopmentWorkspaceId()
  const exception = await prisma.exception.findUnique({
    where: {
      workspaceId_publicId: {
        workspaceId,
        publicId: request.params.id,
      },
    },
    include: {
      workflow: { select: { publicId: true, name: true, description: true } },
      execution: {
        include: {
          workflow: { select: { publicId: true, name: true } },
          steps: { orderBy: { position: 'asc' } },
        },
      },
      reviewDecision: true,
    },
  })

  if (!exception) {
    throw new HttpError(404, 'Exception not found.')
  }

  response.json({
    data: {
      id: exception.publicId,
      title: exception.title,
      description: exception.description,
      workflowId: exception.workflow.publicId,
      workflowName: exception.workflow.name,
      workflow: {
        id: exception.workflow.publicId,
        name: exception.workflow.name,
        description: exception.workflow.description,
      },
      severity: exception.severity,
      status: toPublicStatus(exception.status),
      assignedReviewer: exception.assignedReviewer,
      detectedAt: exception.detectedAt,
      resolvedAt: exception.resolvedAt,
      confidenceScore: exception.confidenceScore.toNumber(),
      executionId: exception.execution.publicId,
      customerMessage: exception.originalCustomerMessage,
      aiResponse: exception.originalAiResponse,
      execution: {
        id: exception.execution.publicId,
        workflowId: exception.execution.workflow.publicId,
        workflowName: exception.execution.workflow.name,
        status:
          exception.execution.status === PrismaExecutionStatus.NeedsReview
            ? 'Needs review'
            : exception.execution.status,
        startedAt: exception.execution.startedAt,
        completedAt: exception.execution.completedAt,
        durationMs: exception.execution.durationMs,
        summary: exception.execution.summary,
        steps: exception.execution.steps.map((step) => ({
          id: step.stepKey,
          name: step.name,
          description: step.description,
          status:
            step.status === PrismaExecutionStepStatus.NeedsReview
              ? 'Needs review'
              : step.status,
          durationMs: step.durationMs,
          output: step.output,
        })),
      },
      reviewDecision: exception.reviewDecision
        ? {
            decision: exception.reviewDecision.decision,
            correctedResponse: exception.reviewDecision.correctedResponse,
            reviewerNotes: exception.reviewDecision.reviewerNotes,
            reviewerName: exception.reviewDecision.reviewerName,
            reviewedAt: exception.reviewDecision.reviewedAt,
          }
        : null,
    },
  })
})
