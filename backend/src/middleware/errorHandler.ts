import type { ErrorRequestHandler } from 'express'
import { HttpError } from './httpError.js'

export const errorHandler: ErrorRequestHandler = (error, _request, response, _next) => {
  // HttpError is for expected API problems, such as a missing record or invalid input.
  if (error instanceof HttpError) {
    response.status(error.statusCode).json({
      status: 'error',
      message: error.message,
    })
    return
  }

  // Malformed JSON is a client input error, not an unexpected server failure.
  if (error instanceof SyntaxError && 'status' in error && error.status === 400) {
    response.status(400).json({
      status: 'error',
      message: 'Request body must be valid JSON.',
    })
    return
  }

  // Unexpected problems should be logged for developers but not expose private details.
  console.error(error)
  response.status(500).json({
    status: 'error',
    message: 'An unexpected error occurred.',
  })
}
