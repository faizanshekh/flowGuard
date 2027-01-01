import { Router } from 'express'
import type { Prisma } from '../generated/prisma/client.js'
import { getDevelopmentWorkspaceId, getPrismaClient } from '../services/apiDatabase.js'
import { getPagination, parseListQuery } from '../validation/listQuery.js'
import { HttpError } from '../middleware/httpError.js'

export const workflowsRouter = Router()

workflowsRouter.get('/', async (request, response) => {
  const query = parseListQuery(request, [], ['name', 'createdAt'] as const, 'name')
  const prisma = getPrismaClient()
  const workspaceId = await getDevelopmentWorkspaceId()
  // Search and filters are applied by Prisma before pagination, not after loading every row.
  const where = {
    workspaceId,
    ...(query.search
      ? {
          OR: [
            { name: { contains: query.search, mode: 'insensitive' as const } },
            { description: { contains: query.search, mode: 'insensitive' as const } },
          ],
        }
      : {}),
  }
  const total = await prisma.workflow.count({ where })
  const pagination = getPagination(total, query.page, query.pageSize)
  const orderBy: Prisma.WorkflowOrderByWithRelationInput[] =
    query.sortBy === 'createdAt'
      ? [{ createdAt: query.sortOrder }, { publicId: 'asc' }]
      : [{ name: query.sortOrder }, { publicId: 'asc' }]
  const workflows = await prisma.workflow.findMany({
    where,
    orderBy,
    skip: pagination.skip,
    take: pagination.pageSize,
  })

  response.json({
    data: workflows.map((workflow) => ({
      id: workflow.publicId,
      name: workflow.name,
      description: workflow.description,
      monitoringEnabled: workflow.monitoringEnabled,
    })),
    pagination: {
      total: pagination.total,
      page: pagination.page,
      pageSize: pagination.pageSize,
      totalPages: pagination.totalPages,
    },
  })
})

workflowsRouter.get('/:id', async (request, response) => {
  const prisma = getPrismaClient()
  const workspaceId = await getDevelopmentWorkspaceId()
  const workflow = await prisma.workflow.findUnique({
    where: {
      workspaceId_publicId: {
        workspaceId,
        publicId: request.params.id,
      },
    },
  })

  if (!workflow) {
    throw new HttpError(404, 'Workflow not found.')
  }

  response.json({
    data: {
      id: workflow.publicId,
      name: workflow.name,
      description: workflow.description,
      monitoringEnabled: workflow.monitoringEnabled,
      createdAt: workflow.createdAt,
      updatedAt: workflow.updatedAt,
    },
  })
})
