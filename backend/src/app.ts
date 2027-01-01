import express from 'express'
import { errorHandler } from './middleware/errorHandler.js'
import { checkDatabaseConnection } from './db/prisma.js'
import { executionsRouter } from './routes/executions.js'
import { exceptionsRouter } from './routes/exceptions.js'
import { workflowsRouter } from './routes/workflows.js'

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

// Group read-only resource routes under the versioned API path.
app.use('/api/v1/workflows', workflowsRouter)
app.use('/api/v1/executions', executionsRouter)
app.use('/api/v1/exceptions', exceptionsRouter)

app.use((_request, response) => {
  response.status(404).json({
    status: 'error',
    message: 'Route not found.',
  })
})

app.use(errorHandler)
