import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '../generated/prisma/client.js'

const databaseUrl = process.env.DATABASE_URL

export const prisma = databaseUrl
  ? new PrismaClient({
      adapter: new PrismaPg({ connectionString: databaseUrl }),
    })
  : null

export type DatabaseConnectionStatus = 'connected' | 'not_configured' | 'unavailable'

export async function checkDatabaseConnection(): Promise<DatabaseConnectionStatus> {
  if (!prisma) {
    return 'not_configured'
  }

  try {
    await prisma.$queryRaw`SELECT 1`
    return 'connected'
  } catch (error) {
    console.error('Database health check failed:', error)
    return 'unavailable'
  }
}
