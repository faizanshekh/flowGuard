export class HttpError extends Error {
  // A small error type lets the shared error handler choose the correct HTTP status.
  constructor(
    public readonly statusCode: number,
    message: string,
  ) {
    super(message)
    this.name = 'HttpError'
  }
}
