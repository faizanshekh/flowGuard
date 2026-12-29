import express from 'express'
import { errorHandler } from './middleware/errorHandler.js'
import { checkDatabaseConnection } from './db/prisma.js'

export const app = express()

app.use(express.json())

app.get('/api/v1/health', async (_request, response) => {
  const database = await checkDatabaseConnection()
  const isDatabaseConnected = database === 'connected'

  response.status(isDatabaseConnected ? 200 : 503).json({
    status: isDatabaseConnected ? 'ok' : 'degraded',
    api: 'ok',
    database,
  })
})

app.use(errorHandler)
