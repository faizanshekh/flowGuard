import { Router } from 'express'
import {
  AuditEventType as PrismaAuditEventType,
  ExceptionStatus as PrismaExceptionStatus,
} from '../generated/prisma/enums.js'
import type { Prisma } from '../generated/prisma/client.js'
import { HttpError } from '../middleware/httpError.js'
import { getDevelopmentWorkspaceId, getPrismaClient } from '../services/apiDatabase.js'
import { getPagination, parseListQuery, parseOptionalFilter } from '../validation/listQuery.js'

const eventTypes = ['ReviewApproved', 'ReviewRejected'] as const
const eventTypeToPrisma = {
  ReviewApproved: PrismaAuditEventType.ReviewApproved,
  ReviewRejected: PrismaAuditEventType.ReviewRejected,
}

function parseDateFilter(value: string | null, name: string): Date | undefined {
  if (value === null) return undefined
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new HttpError(400, `Query parameter "${name}" must be a date in YYYY-MM-DD format.`)
  }

  const date = new Date(`${value}T00:00:00.000Z`)
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
    throw new HttpError(400, `Query parameter "${name}" must be a valid calendar date.`)
  }
  return date
}

function toPublicStatus(status: string) {
  return status === PrismaExceptionStatus.InReview ? 'In Review' : status
}

export const auditEventsRouter = Router()

auditEventsRouter.get('/', async (request, response) => {
  const query = parseListQuery(
    request,
    ['eventType', 'exception', 'workflow', 'from', 'to'],
    ['createdAt', 'eventType', 'exceptionId'] as const,
    'createdAt',
  )
  const selectedEventType = parseOptionalFilter(query.params, 'eventType', eventTypes)
  const exceptionPublicId = parseOptionalFilter(query.params, 'exception')
  const workflowPublicId = parseOptionalFilter(query.params, 'workflow')
  const from = parseDateFilter(query.params.get('from'), 'from')
  const to = parseDateFilter(query.params.get('to'), 'to')

  if (exceptionPublicId && exceptionPublicId.length > 100) {
    throw new HttpError(400, 'Query parameter "exception" must be 100 characters or fewer.')
  }
  if (workflowPublicId && workflowPublicId.length > 100) {
    throw new HttpError(400, 'Query parameter "workflow" must be 100 characters or fewer.')
  }
  if (from && to && from > to) {
    throw new HttpError(400, 'The "from" date must be on or before the "to" date.')
  }

  const prisma = getPrismaClient()
  const workspaceId = await getDevelopmentWorkspaceId()

  if (exceptionPublicId) {
    const exceptionExists = await prisma.exception.findUnique({
      where: { workspaceId_publicId: { workspaceId, publicId: exceptionPublicId } },
      select: { id: true },
    })
    if (!exceptionExists) {
      throw new HttpError(400, `Unknown exception filter "${exceptionPublicId}".`)
    }
  }
  if (workflowPublicId) {
    const workflowExists = await prisma.workflow.findUnique({
      where: { workspaceId_publicId: { workspaceId, publicId: workflowPublicId } },
      select: { id: true },
    })
    if (!workflowExists) {
      throw new HttpError(400, `Unknown workflow filter "${workflowPublicId}".`)
    }
  }

  const exceptionFilter: Prisma.ExceptionWhereInput = {
    ...(exceptionPublicId ? { publicId: exceptionPublicId } : {}),
    ...(workflowPublicId ? { workflow: { is: { publicId: workflowPublicId } } } : {}),
  }

  const where: Prisma.AuditEventWhereInput = {
    workspaceId,
    ...(selectedEventType ? { eventType: eventTypeToPrisma[selectedEventType] } : {}),
    ...(exceptionPublicId || workflowPublicId ? { exception: { is: exceptionFilter } } : {}),
    ...(from || to
      ? {
          createdAt: {
            ...(from ? { gte: from } : {}),
            ...(to ? { lt: new Date(to.getTime() + 24 * 60 * 60 * 1000) } : {}),
          },
        }
      : {}),
    ...(query.search
      ? {
          OR: [
            { reviewerName: { contains: query.search, mode: 'insensitive' as const } },
            { reviewerNotes: { contains: query.search, mode: 'insensitive' as const } },
            { correctedResponse: { contains: query.search, mode: 'insensitive' as const } },
            {
              exception: {
                is: {
                  OR: [
                    { publicId: { contains: query.search, mode: 'insensitive' as const } },
                    { title: { contains: query.search, mode: 'insensitive' as const } },
                    { workflow: { is: { name: { contains: query.search, mode: 'insensitive' as const } } } },
                    { execution: { is: { publicId: { contains: query.search, mode: 'insensitive' as const } } } },
                  ],
                },
              },
            },
          ],
        }
      : {}),
  }

  const total = await prisma.auditEvent.count({ where })
  const pagination = getPagination(total, query.page, query.pageSize)
  const direction = query.sortOrder
  const primaryOrder: Prisma.AuditEventOrderByWithRelationInput =
    query.sortBy === 'exceptionId'
      ? { exception: { publicId: direction } }
      : query.sortBy === 'eventType'
        ? { eventType: direction }
        : { createdAt: direction }
  const events = await prisma.auditEvent.findMany({
    where,
    include: {
      exception: {
        select: {
          publicId: true,
          title: true,
          workflow: { select: { publicId: true, name: true } },
          execution: { select: { publicId: true } },
        },
      },
    },
    orderBy: [primaryOrder, { createdAt: direction }, { id: 'asc' }],
    skip: pagination.skip,
    take: pagination.pageSize,
  })

  response.json({
    data: events.map((event) => ({
      id: event.id,
      eventType: event.eventType,
      decision: event.eventType === PrismaAuditEventType.ReviewApproved ? 'Approved' : 'Rejected',
      previousStatus: toPublicStatus(event.previousStatus),
      resultingStatus: toPublicStatus(event.resultingStatus),
      reviewerName: event.reviewerName,
      reviewerNotes: event.reviewerNotes,
      correctedResponse: event.correctedResponse,
      createdAt: event.createdAt,
      exception: {
        id: event.exception.publicId,
        title: event.exception.title,
      },
      workflow: {
        id: event.exception.workflow.publicId,
        name: event.exception.workflow.name,
      },
      execution: {
        id: event.exception.execution.publicId,
      },
    })),
    pagination: {
      total: pagination.total,
      page: pagination.page,
      pageSize: pagination.pageSize,
      totalPages: pagination.totalPages,
    },
  })
})
