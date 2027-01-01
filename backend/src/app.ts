import express from 'express'
import { errorHandler } from './middleware/errorHandler.js'
import { checkDatabaseConnection } from './db/prisma.js'
import { auditEventsRouter } from './routes/auditEvents.js'
import { executionsRouter } from './routes/executions.js'
import { exceptionsRouter } from './routes/exceptions.js'
import { workflowsRouter } from './routes/workflows.js'

export const app = express()

// Allow requests from the local Vite app without opening the API to every website.
app.use((request, response, next) => {
  const origin = request.get('Origin')
  const frontendOrigin = process.env.FRONTEND_ORIGIN ?? 'http://localhost:5173'

  if (origin === frontendOrigin) {
    response.header('Access-Control-Allow-Origin', frontendOrigin)
    response.header('Vary', 'Origin')
    response.header('Access-Control-Allow-Methods', 'GET, PUT, OPTIONS')
    response.header('Access-Control-Allow-Headers', 'Accept, Content-Type')
  }

  if (request.method === 'OPTIONS') {
    return origin === frontendOrigin ? response.sendStatus(204) : response.sendStatus(403)
  }

  next()
})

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
app.use('/api/v1/audit-events', auditEventsRouter)

app.use((_request, response) => {
  response.status(404).json({
    status: 'error',
    message: 'Route not found.',
  })
})

app.use(errorHandler)
