interface ApiResponseMeta {
  timestamp: string
  requestId?: string
}

class ApiResponse<T> {
  readonly success: boolean = true
  readonly meta: ApiResponseMeta

  constructor(
    readonly statusCode: number,
    readonly message: string,
    readonly data: T,
    requestId?: string,
  ) {
    this.meta = {
      timestamp: new Date().toISOString(),
      ...(requestId && { requestId }),
    }
  }
}

export { ApiResponse }
