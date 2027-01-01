import 'dotenv/config'
import { PrismaPg } from '@prisma/adapter-pg'
import { exceptionRecords } from '../../src/data/exceptions.ts'
import { executionRecords } from '../../src/data/executions.ts'
import { PrismaClient } from '../src/generated/prisma/client.js'
import {
  ExceptionStatus as PrismaExceptionStatus,
  ExecutionStatus as PrismaExecutionStatus,
  ExecutionStepStatus as PrismaExecutionStepStatus,
} from '../src/generated/prisma/enums.js'
import type { ExceptionStatus as FrontendExceptionStatus } from '../../src/types/exceptions.ts'
import type {
  ExecutionStatus as FrontendExecutionStatus,
  ExecutionStepStatus as FrontendStepStatus,
} from '../../src/types/executions.ts'

const connectionString = process.env.DATABASE_URL

if (process.env.NODE_ENV !== 'development') {
  throw new Error('Seeding is allowed only when NODE_ENV is set to development.')
}

if (!connectionString) {
  throw new Error('DATABASE_URL must be set to seed the development database.')
}

const databaseUrl = new URL(connectionString)
const localHosts = new Set(['localhost', '127.0.0.1', '::1'])
const isDevelopmentDatabase = /_(dev|development)$/i.test(databaseUrl.pathname.slice(1))

if (!localHosts.has(databaseUrl.hostname) || !isDevelopmentDatabase) {
  throw new Error(
    'Seeding requires a local PostgreSQL host and a database name ending in _dev or _development.',
  )
}

const adapter = new PrismaPg({ connectionString })
const prisma = new PrismaClient({ adapter })

// Use one fixed UTC reference so repeated seed runs create the same sample dates.
const seedReferenceNow = Date.now()
const stableSampleTime = Date.parse('2026-12-31T12:00:00.000Z')

const executionStatusMap: Record<FrontendExecutionStatus, keyof typeof PrismaExecutionStatus> = {
  Successful: 'Successful',
  Failed: 'Failed',
  'Needs review': 'NeedsReview',
  Running: 'Running',
}

const executionStepStatusMap: Record<FrontendStepStatus, keyof typeof PrismaExecutionStepStatus> = {
  Successful: 'Successful',
  Failed: 'Failed',
  'Needs review': 'NeedsReview',
  Running: 'Running',
  Skipped: 'Skipped',
}

const exceptionStatusMap: Record<FrontendExceptionStatus, keyof typeof PrismaExceptionStatus> = {
  Open: 'Open',
  'In Review': 'InReview',
  Resolved: 'Resolved',
  Rejected: 'Rejected',
}

function getStableTimestamp(sourceTimestamp: string): Date {
  const sourceTime = Date.parse(sourceTimestamp)

  if (Number.isNaN(sourceTime)) {
    throw new Error(`Invalid sample timestamp: ${sourceTimestamp}`)
  }

  const offsetMinutes = Math.round((sourceTime - seedReferenceNow) / 60_000)
  return new Date(stableSampleTime + offsetMinutes * 60_000)
}

const workflowDefaults = [
  {
    publicId: 'invoice-processing',
    name: 'Invoice Processing',
    description: 'Reads invoice details and checks extracted values.',
    monitoringEnabled: true,
  },
  {
    publicId: 'customer-support',
    name: 'Customer Support Automation',
    description: 'Prepares and checks responses to customer requests.',
    monitoringEnabled: true,
  },
  {
    publicId: 'refund-handling',
    name: 'Refund Request Handling',
    description: 'Checks refund requests against order and payment details.',
    monitoringEnabled: true,
  },
  {
    publicId: 'order-classification',
    name: 'Order Classification',
    description: 'Places incoming orders into the best matching category.',
    monitoringEnabled: true,
  },
]

async function seedDevelopmentData() {
  await prisma.$transaction(async (transaction) => {
    const workspace = await transaction.workspace.upsert({
      where: { slug: 'flowguard-development' },
      update: {},
      create: {
        slug: 'flowguard-development',
        name: 'FlowGuard Workspace',
        description: 'Monitor AI workflows and review exceptions.',
      },
    })

    for (const workflow of workflowDefaults) {
      // Upsert finds by public ID and creates only when no matching row exists.
      await transaction.workflow.upsert({
        where: {
          workspaceId_publicId: {
            workspaceId: workspace.id,
            publicId: workflow.publicId,
          },
        },
        update: {},
        create: {
          ...workflow,
          workspaceId: workspace.id,
        },
      })
    }

    await transaction.workspacePreferences.upsert({
      where: { workspaceId: workspace.id },
      update: {},
      create: {
        workspaceId: workspace.id,
        timeZone: 'UTC',
        dateFormat: 'MM/DD/YYYY',
        defaultPriority: 'High',
        requireReviewerNotes: false,
        showCompletedExceptions: true,
        notifyNewExceptions: true,
        notifyFailedExecutions: true,
        notifyReviewCompleted: true,
        notifyDailySummary: false,
      },
    })

    const workflows = await transaction.workflow.findMany({
      where: { workspaceId: workspace.id },
      select: { id: true, publicId: true },
    })
    const workflowIds = new Map(workflows.map((workflow) => [workflow.publicId, workflow.id]))

    for (const execution of executionRecords) {
      if (!workflowIds.has(execution.workflowId)) {
        throw new Error(`Workflow "${execution.workflowId}" is missing from the development workspace.`)
      }
    }

    const executionIdSet = new Set(executionRecords.map((execution) => execution.id))
    const exceptionByExecutionId = new Map<string, (typeof exceptionRecords)[number]>()

    for (const exception of exceptionRecords) {
      if (!executionIdSet.has(exception.executionId)) {
        throw new Error(`Exception "${exception.id}" refers to missing execution "${exception.executionId}".`)
      }

      if (exceptionByExecutionId.has(exception.executionId)) {
        throw new Error(`More than one sample exception refers to execution "${exception.executionId}".`)
      }

      exceptionByExecutionId.set(exception.executionId, exception)
    }

    for (const execution of executionRecords) {
      const relatedException = exceptionByExecutionId.get(execution.id)
      if ((relatedException?.id ?? null) !== execution.relatedExceptionId) {
        throw new Error(`Execution "${execution.id}" has an inconsistent exception relationship.`)
      }
    }

    const sampleExecutionPublicIds = executionRecords.map((execution) => execution.id)
    const sampleExceptionPublicIds = exceptionRecords.map((exception) => exception.id)
    const existingExecutions = await transaction.execution.findMany({
      where: {
        workspaceId: workspace.id,
        publicId: { in: sampleExecutionPublicIds },
      },
      select: { id: true, publicId: true, workflowId: true },
    })
    const existingExecutionByPublicId = new Map(
      existingExecutions.map((execution) => [execution.publicId, execution]),
    )

    for (const execution of executionRecords) {
      const existing = existingExecutionByPublicId.get(execution.id)
      const expectedWorkflowId = workflowIds.get(execution.workflowId)
      if (existing && existing.workflowId !== expectedWorkflowId) {
        throw new Error(
          `Execution "${execution.id}" already belongs to a different workflow; no records were changed.`,
        )
      }
    }

    const existingExceptions = await transaction.exception.findMany({
      where: {
        workspaceId: workspace.id,
        OR: [
          { publicId: { in: sampleExceptionPublicIds } },
          { executionId: { in: existingExecutions.map((execution) => execution.id) } },
        ],
      },
      select: { id: true, publicId: true, executionId: true, workflowId: true },
    })

    const expectedExceptionByPublicId = new Map(
      exceptionRecords.map((exception) => [exception.id, exception]),
    )
    const expectedExceptionByExecutionPublicId = new Map(
      exceptionRecords.map((exception) => [exception.executionId, exception]),
    )

    for (const existing of existingExceptions) {
      const expectedByPublicId = expectedExceptionByPublicId.get(existing.publicId)
      const expectedByExecution = executionRecords.find(
        (execution) => existingExecutionByPublicId.get(execution.id)?.id === existing.executionId,
      )
      const expectedException = expectedByPublicId ?? (
        expectedByExecution
          ? expectedExceptionByExecutionPublicId.get(expectedByExecution.id)
          : undefined
      )

      if (
        !expectedException ||
        existing.publicId !== expectedException.id ||
        existing.workflowId !== workflowIds.get(expectedException.workflowId) ||
        existing.executionId !== existingExecutionByPublicId.get(expectedException.executionId)?.id
      ) {
        throw new Error(
          `Existing exception "${existing.publicId}" conflicts with the sample relationships; no records were changed.`,
        )
      }
    }

    const executionIdByPublicId = new Map<string, string>()

    for (const execution of executionRecords) {
      const workflowId = workflowIds.get(execution.workflowId)
      if (!workflowId) {
        throw new Error(`Workflow "${execution.workflowId}" is missing from the development workspace.`)
      }

      const startedAt = getStableTimestamp(execution.startedAt)
      const completedAt = execution.completedAt
        ? new Date(
            startedAt.getTime() +
              (Date.parse(execution.completedAt) - Date.parse(execution.startedAt)),
          )
        : null
      const savedExecution = await transaction.execution.upsert({
        where: {
          workspaceId_publicId: {
            workspaceId: workspace.id,
            publicId: execution.id,
          },
        },
        // Empty update settings protect existing records from being overwritten.
        update: {},
        create: {
          workspaceId: workspace.id,
          workflowId,
          publicId: execution.id,
          status: PrismaExecutionStatus[executionStatusMap[execution.status]],
          startedAt,
          completedAt,
          durationMs: execution.durationMs,
          summary: execution.summary,
        },
      })
      executionIdByPublicId.set(execution.id, savedExecution.id)

      for (const [positionIndex, step] of execution.steps.entries()) {
        await transaction.executionStep.upsert({
          where: {
            executionId_stepKey: {
              executionId: savedExecution.id,
              stepKey: step.id,
            },
          },
          update: {},
          create: {
            executionId: savedExecution.id,
            stepKey: step.id,
            position: positionIndex + 1,
            name: step.name,
            description: step.description,
            status: PrismaExecutionStepStatus[executionStepStatusMap[step.status]],
            durationMs: step.durationMs,
            output: step.output ?? null,
          },
        })
      }
    }

    for (const exception of exceptionRecords) {
      const workflowId = workflowIds.get(exception.workflowId)
      const executionId = executionIdByPublicId.get(exception.executionId)

      if (!workflowId || !executionId) {
        throw new Error(`Exception "${exception.id}" has a missing workflow or execution.`)
      }

      await transaction.exception.upsert({
        where: {
          workspaceId_publicId: {
            workspaceId: workspace.id,
            publicId: exception.id,
          },
        },
        update: {},
        create: {
          workspaceId: workspace.id,
          workflowId,
          executionId,
          publicId: exception.id,
          title: exception.title,
          description: exception.description,
          severity: exception.severity,
          status: PrismaExceptionStatus[exceptionStatusMap[exception.status]],
          assignedReviewer: exception.assignedReviewer,
          detectedAt: getStableTimestamp(exception.detectedAt),
          resolvedAt: exception.resolvedAt ? getStableTimestamp(exception.resolvedAt) : null,
          confidenceScore: exception.confidenceScore,
          originalCustomerMessage: exception.customerMessage,
          originalAiResponse: exception.aiResponse,
        },
      })
    }
  })

  console.log(
    `Development data is ready: ${executionRecords.length} executions, ` +
      `${executionRecords.reduce((count, execution) => count + execution.steps.length, 0)} steps, ` +
      `${exceptionRecords.length} exceptions.`,
  )
}

seedDevelopmentData()
  .catch((error: unknown) => {
    console.error('Development seed failed:', error)
    process.exitCode = 1
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
