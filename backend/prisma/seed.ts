import 'dotenv/config'
import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '../src/generated/prisma/client.js'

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
  })

  console.log('Development workspace, workflows, and preferences are ready.')
}

seedDevelopmentData()
  .catch((error: unknown) => {
    console.error('Development seed failed:', error)
    process.exitCode = 1
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
