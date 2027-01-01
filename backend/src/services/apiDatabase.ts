import { prisma } from '../db/prisma.js'
import { HttpError } from '../middleware/httpError.js'

export function getPrismaClient() {
  if (!prisma) {
    throw new HttpError(503, 'The database is not configured.')
  }

  return prisma
}

export async function getDevelopmentWorkspaceId() {
  const client = getPrismaClient()
  // Phase 12 uses one fixed development workspace until workspace switching is added.
  const workspace = await client.workspace.findUnique({
    where: { slug: 'flowguard-development' },
    select: { id: true },
  })

  if (!workspace) {
    throw new HttpError(503, 'The development workspace is not available.')
  }

  return workspace.id
}
