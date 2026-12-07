class ApiError extends Error {
  constructor(
    message: string,
    readonly statusCode: number,
    readonly isOperational: boolean = true,
    readonly details?: unknown,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

export { ApiError }
