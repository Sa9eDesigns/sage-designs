import { NextResponse } from 'next/server'
import { ZodError } from 'zod'
import { Prisma } from '@prisma/client'

export enum ErrorCode {
  // Authentication errors
  UNAUTHORIZED = 'UNAUTHORIZED',
  FORBIDDEN = 'FORBIDDEN',
  INVALID_TOKEN = 'INVALID_TOKEN',
  SESSION_EXPIRED = 'SESSION_EXPIRED',
  
  // Validation errors
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  INVALID_INPUT = 'INVALID_INPUT',
  MISSING_REQUIRED_FIELD = 'MISSING_REQUIRED_FIELD',
  
  // Resource errors
  NOT_FOUND = 'NOT_FOUND',
  ALREADY_EXISTS = 'ALREADY_EXISTS',
  RESOURCE_CONFLICT = 'RESOURCE_CONFLICT',
  
  // Permission errors
  INSUFFICIENT_PERMISSIONS = 'INSUFFICIENT_PERMISSIONS',
  WORKSPACE_ACCESS_DENIED = 'WORKSPACE_ACCESS_DENIED',
  
  // Rate limiting
  RATE_LIMIT_EXCEEDED = 'RATE_LIMIT_EXCEEDED',
  
  // File system errors
  FILE_NOT_FOUND = 'FILE_NOT_FOUND',
  FILE_TOO_LARGE = 'FILE_TOO_LARGE',
  INVALID_FILE_TYPE = 'INVALID_FILE_TYPE',
  DISK_SPACE_EXCEEDED = 'DISK_SPACE_EXCEEDED',
  
  // AI service errors
  AI_SERVICE_UNAVAILABLE = 'AI_SERVICE_UNAVAILABLE',
  AI_QUOTA_EXCEEDED = 'AI_QUOTA_EXCEEDED',
  AI_INVALID_MODEL = 'AI_INVALID_MODEL',
  
  // Database errors
  DATABASE_ERROR = 'DATABASE_ERROR',
  CONNECTION_ERROR = 'CONNECTION_ERROR',
  TRANSACTION_FAILED = 'TRANSACTION_FAILED',
  
  // External service errors
  EXTERNAL_SERVICE_ERROR = 'EXTERNAL_SERVICE_ERROR',
  NETWORK_ERROR = 'NETWORK_ERROR',
  TIMEOUT_ERROR = 'TIMEOUT_ERROR',
  
  // Terminal errors
  COMMAND_NOT_ALLOWED = 'COMMAND_NOT_ALLOWED',
  TERMINAL_TIMEOUT = 'TERMINAL_TIMEOUT',
  SANDBOX_ERROR = 'SANDBOX_ERROR',
  
  // Generic errors
  INTERNAL_SERVER_ERROR = 'INTERNAL_SERVER_ERROR',
  BAD_REQUEST = 'BAD_REQUEST',
  SERVICE_UNAVAILABLE = 'SERVICE_UNAVAILABLE',
}

export interface ErrorDetails {
  code: ErrorCode
  message: string
  details?: any
  field?: string
  statusCode: number
  timestamp: Date
  requestId?: string
}

export class AppError extends Error {
  public readonly code: ErrorCode
  public readonly statusCode: number
  public readonly details?: any
  public readonly field?: string
  public readonly timestamp: Date
  public readonly requestId?: string

  constructor(
    code: ErrorCode,
    message: string,
    statusCode: number = 500,
    details?: any,
    field?: string,
    requestId?: string
  ) {
    super(message)
    this.name = 'AppError'
    this.code = code
    this.statusCode = statusCode
    this.details = details
    this.field = field
    this.timestamp = new Date()
    this.requestId = requestId

    // Maintain proper stack trace
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, AppError)
    }
  }

  toJSON(): ErrorDetails {
    return {
      code: this.code,
      message: this.message,
      details: this.details,
      field: this.field,
      statusCode: this.statusCode,
      timestamp: this.timestamp,
      requestId: this.requestId,
    }
  }
}

export class ErrorHandler {
  /**
   * Handle and format errors for API responses
   */
  static handleError(error: unknown, requestId?: string): NextResponse {
    console.error('Error occurred:', error)

    // Log error details
    this.logError(error, requestId)

    if (error instanceof AppError) {
      return NextResponse.json(
        {
          error: error.toJSON(),
          success: false,
        },
        { status: error.statusCode }
      )
    }

    if (error instanceof ZodError) {
      return this.handleValidationError(error, requestId)
    }

    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      return this.handlePrismaError(error, requestId)
    }

    if (error instanceof TypeError && error.message.includes('fetch')) {
      return NextResponse.json(
        {
          error: {
            code: ErrorCode.NETWORK_ERROR,
            message: 'Network request failed',
            statusCode: 503,
            timestamp: new Date(),
            requestId,
          },
          success: false,
        },
        { status: 503 }
      )
    }

    // Generic error handling
    return NextResponse.json(
      {
        error: {
          code: ErrorCode.INTERNAL_SERVER_ERROR,
          message: process.env.NODE_ENV === 'development' 
            ? (error instanceof Error ? error.message : 'Unknown error')
            : 'Internal server error',
          statusCode: 500,
          timestamp: new Date(),
          requestId,
        },
        success: false,
      },
      { status: 500 }
    )
  }

  /**
   * Handle Zod validation errors
   */
  private static handleValidationError(error: ZodError, requestId?: string): NextResponse {
    const validationErrors = error.errors.map(err => ({
      field: err.path.join('.'),
      message: err.message,
      code: err.code,
    }))

    return NextResponse.json(
      {
        error: {
          code: ErrorCode.VALIDATION_ERROR,
          message: 'Validation failed',
          details: validationErrors,
          statusCode: 400,
          timestamp: new Date(),
          requestId,
        },
        success: false,
      },
      { status: 400 }
    )
  }

  /**
   * Handle Prisma database errors
   */
  private static handlePrismaError(
    error: Prisma.PrismaClientKnownRequestError,
    requestId?: string
  ): NextResponse {
    let appError: AppError

    switch (error.code) {
      case 'P2002':
        appError = new AppError(
          ErrorCode.ALREADY_EXISTS,
          'Resource already exists',
          409,
          { constraint: error.meta?.target },
          undefined,
          requestId
        )
        break
      case 'P2025':
        appError = new AppError(
          ErrorCode.NOT_FOUND,
          'Resource not found',
          404,
          undefined,
          undefined,
          requestId
        )
        break
      case 'P2003':
        appError = new AppError(
          ErrorCode.RESOURCE_CONFLICT,
          'Foreign key constraint failed',
          409,
          { field: error.meta?.field_name },
          undefined,
          requestId
        )
        break
      case 'P2014':
        appError = new AppError(
          ErrorCode.VALIDATION_ERROR,
          'Invalid relation',
          400,
          undefined,
          undefined,
          requestId
        )
        break
      default:
        appError = new AppError(
          ErrorCode.DATABASE_ERROR,
          'Database operation failed',
          500,
          { code: error.code },
          undefined,
          requestId
        )
    }

    return NextResponse.json(
      {
        error: appError.toJSON(),
        success: false,
      },
      { status: appError.statusCode }
    )
  }

  /**
   * Log error details
   */
  private static logError(error: unknown, requestId?: string): void {
    const errorInfo = {
      timestamp: new Date().toISOString(),
      requestId,
      error: {
        name: error instanceof Error ? error.name : 'Unknown',
        message: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined,
      },
    }

    if (process.env.NODE_ENV === 'development') {
      console.error('Error details:', JSON.stringify(errorInfo, null, 2))
    } else {
      // In production, you might want to send to a logging service
      console.error('Error occurred:', errorInfo)
    }
  }

  /**
   * Create common error instances
   */
  static unauthorized(message: string = 'Unauthorized', requestId?: string): AppError {
    return new AppError(ErrorCode.UNAUTHORIZED, message, 401, undefined, undefined, requestId)
  }

  static forbidden(message: string = 'Forbidden', requestId?: string): AppError {
    return new AppError(ErrorCode.FORBIDDEN, message, 403, undefined, undefined, requestId)
  }

  static notFound(resource: string = 'Resource', requestId?: string): AppError {
    return new AppError(ErrorCode.NOT_FOUND, `${resource} not found`, 404, undefined, undefined, requestId)
  }

  static badRequest(message: string = 'Bad request', requestId?: string): AppError {
    return new AppError(ErrorCode.BAD_REQUEST, message, 400, undefined, undefined, requestId)
  }

  static validationError(message: string, field?: string, requestId?: string): AppError {
    return new AppError(ErrorCode.VALIDATION_ERROR, message, 400, undefined, field, requestId)
  }

  static workspaceAccessDenied(requestId?: string): AppError {
    return new AppError(
      ErrorCode.WORKSPACE_ACCESS_DENIED,
      'Access to workspace denied',
      403,
      undefined,
      undefined,
      requestId
    )
  }

  static fileTooLarge(maxSize: number, requestId?: string): AppError {
    return new AppError(
      ErrorCode.FILE_TOO_LARGE,
      `File size exceeds maximum allowed size of ${maxSize} bytes`,
      413,
      { maxSize },
      undefined,
      requestId
    )
  }

  static invalidFileType(allowedTypes: string[], requestId?: string): AppError {
    return new AppError(
      ErrorCode.INVALID_FILE_TYPE,
      'Invalid file type',
      400,
      { allowedTypes },
      undefined,
      requestId
    )
  }

  static aiServiceUnavailable(service: string, requestId?: string): AppError {
    return new AppError(
      ErrorCode.AI_SERVICE_UNAVAILABLE,
      `AI service ${service} is currently unavailable`,
      503,
      { service },
      undefined,
      requestId
    )
  }

  static commandNotAllowed(command: string, requestId?: string): AppError {
    return new AppError(
      ErrorCode.COMMAND_NOT_ALLOWED,
      `Command '${command}' is not allowed`,
      403,
      { command },
      undefined,
      requestId
    )
  }

  static rateLimitExceeded(limit: number, window: string, requestId?: string): AppError {
    return new AppError(
      ErrorCode.RATE_LIMIT_EXCEEDED,
      `Rate limit exceeded: ${limit} requests per ${window}`,
      429,
      { limit, window },
      undefined,
      requestId
    )
  }
}

/**
 * Async error wrapper for API routes
 */
export function asyncHandler(
  handler: (req: Request, context?: any) => Promise<Response>
) {
  return async (req: Request, context?: any): Promise<Response> => {
    try {
      return await handler(req, context)
    } catch (error) {
      const requestId = req.headers.get('x-request-id') || undefined
      return ErrorHandler.handleError(error, requestId)
    }
  }
}

/**
 * Validation helper
 */
export function validateRequired<T>(
  value: T | undefined | null,
  fieldName: string,
  requestId?: string
): T {
  if (value === undefined || value === null || value === '') {
    throw ErrorHandler.validationError(
      `${fieldName} is required`,
      fieldName,
      requestId
    )
  }
  return value
}

/**
 * Permission check helper
 */
export function requirePermission(
  condition: boolean,
  message: string = 'Insufficient permissions',
  requestId?: string
): void {
  if (!condition) {
    throw ErrorHandler.forbidden(message, requestId)
  }
}

/**
 * Resource existence check helper
 */
export function requireResource<T>(
  resource: T | null | undefined,
  resourceName: string = 'Resource',
  requestId?: string
): T {
  if (!resource) {
    throw ErrorHandler.notFound(resourceName, requestId)
  }
  return resource
}
