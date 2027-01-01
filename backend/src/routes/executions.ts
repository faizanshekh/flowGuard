import { Router } from 'express'
import {
  ExecutionStatus as PrismaExecutionStatus,
  ExecutionStepStatus as PrismaExecutionStepStatus,
} from '../generated/prisma/enums.js'
import type { Prisma } from '../generated/prisma/client.js'
import { getDevelopmentWorkspaceId, getPrismaClient } from '../services/apiDatabase.js'
import { HttpError } from '../middleware/httpError.js'
import { getPagination, parseListQuery, parseOptionalFilter } from '../validation/listQuery.js'

const executionStatuses = ['All', 'Successful', 'Failed', 'Needs review', 'Running'] as const
const executionStatusToPrisma = {
  Successful: PrismaExecutionStatus.Successful,
  Failed: PrismaExecutionStatus.Failed,
  'Needs review': PrismaExecutionStatus.NeedsReview,
  Running: PrismaExecutionStatus.Running,
}

function toPublicStatus(status: string) {
  return status === PrismaExecutionStatus.NeedsReview ? 'Needs review' : status
}

export const executionsRouter = Router()

executionsRouter.get('/', async (request, response) => {
  const query = parseListQuery(
    request,
    ['status', 'workflow'],
    ['startedAt', 'durationMs'] as const,
    'startedAt',
  )
  const selectedStatus = parseOptionalFilter(query.params, 'status', executionStatuses)
  const selectedWorkflow = parseOptionalFilter(query.params, 'workflow')
  const status = selectedStatus === 'All' ? undefined : selectedStatus
  const workflow = selectedWorkflow === 'All' ? undefined : selectedWorkflow
  const prisma = getPrismaClient()
  const workspaceId = await getDevelopmentWorkspaceId()
  // Keep the public workflow and exception IDs while filtering through database UUID relationships.
  const where = {
    workspaceId,
    ...(status ? { status: executionStatusToPrisma[status] } : {}),
    ...(workflow ? { workflow: { is: { publicId: workflow } } } : {}),
    ...(query.search
      ? {
          OR: [
            { publicId: { contains: query.search, mode: 'insensitive' as const } },
            { workflow: { is: { name: { contains: query.search, mode: 'insensitive' as const } } } },
          ],
        }
      : {}),
  }
  const total = await prisma.execution.count({ where })
  const pagination = getPagination(total, query.page, query.pageSize)
  const orderBy: Prisma.ExecutionOrderByWithRelationInput =
    query.sortBy === 'durationMs'
      ? { durationMs: { sort: query.sortOrder, nulls: 'last' as const } }
      : { startedAt: query.sortOrder }
  const executions = await prisma.execution.findMany({
    where,
    include: {
      workflow: { select: { publicId: true, name: true } },
      exception: { select: { publicId: true } },
      _count: { select: { steps: true } },
    },
    orderBy: [orderBy, { publicId: 'asc' }],
    skip: pagination.skip,
    take: pagination.pageSize,
  })

  response.json({
    data: executions.map((execution) => ({
      id: execution.publicId,
      workflowId: execution.workflow.publicId,
      workflowName: execution.workflow.name,
      status: toPublicStatus(execution.status),
      startedAt: execution.startedAt,
      completedAt: execution.completedAt,
      durationMs: execution.durationMs,
      stepCount: execution._count.steps,
      relatedExceptionId: execution.exception?.publicId ?? null,
      summary: execution.summary,
    })),
    pagination: {
      total: pagination.total,
      page: pagination.page,
      pageSize: pagination.pageSize,
      totalPages: pagination.totalPages,
    },
  })
})

executionsRouter.get('/:id', async (request, response) => {
  const prisma = getPrismaClient()
  const workspaceId = await getDevelopmentWorkspaceId()
  const execution = await prisma.execution.findUnique({
    where: {
      workspaceId_publicId: {
        workspaceId,
        publicId: request.params.id,
      },
    },
    include: {
      workflow: { select: { publicId: true, name: true, description: true } },
      // Prisma returns steps in their stored sequence for the execution timeline.
      steps: { orderBy: { position: 'asc' } },
      exception: {
        select: {
          publicId: true,
          title: true,
          status: true,
          severity: true,
        },
      },
    },
  })

  if (!execution) {
    throw new HttpError(404, 'Execution not found.')
  }

  response.json({
    data: {
      id: execution.publicId,
      workflowId: execution.workflow.publicId,
      workflowName: execution.workflow.name,
      workflow: {
        id: execution.workflow.publicId,
        name: execution.workflow.name,
        description: execution.workflow.description,
      },
      status: toPublicStatus(execution.status),
      startedAt: execution.startedAt,
      completedAt: execution.completedAt,
      durationMs: execution.durationMs,
      stepCount: execution.steps.length,
      summary: execution.summary,
      relatedExceptionId: execution.exception?.publicId ?? null,
      relatedException: execution.exception
        ? {
            id: execution.exception.publicId,
            title: execution.exception.title,
            status: toPublicStatus(execution.exception.status),
            severity: execution.exception.severity,
          }
        : null,
      steps: execution.steps.map((step) => ({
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
  })
})
