// Error handling utilities

export interface ApiError {
  message: string;
  status?: number;
  code?: string;
  details?: any;
}

export interface ErrorResponse {
  error: string;
  message: string;
  statusCode: number;
  timestamp: string;
  path: string;
}

export class AppError extends Error {
  public status?: number;
  public code?: string;
  public details?: any;

  constructor(message: string, status?: number, code?: string, details?: any) {
    super(message);
    this.name = 'AppError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function isApiError(error: any): error is ApiError {
  return error && typeof error.message === 'string';
}

export function isErrorResponse(response: any): response is ErrorResponse {
  return (
    response &&
    typeof response.error === 'string' &&
    typeof response.statusCode === 'number'
  );
}

export function parseApiError(error: any): ApiError {
  // Network error
  if (!error.response) {
    return {
      message: error.message || 'Network error occurred',
      code: 'NETWORK_ERROR',
    };
  }

  // HTTP error response
  const { status, data } = error.response;

  if (isErrorResponse(data)) {
    return {
      message: data.message || data.error || 'An error occurred',
      status,
      code: data.error,
      details: data,
    };
  }

  // Generic HTTP error
  return {
    message: data?.message || `HTTP ${status} Error`,
    status,
    code: `HTTP_${status}`,
    details: data,
  };
}

export function getErrorMessage(error: any): string {
  if (typeof error === 'string') {
    return error;
  }

  if (isApiError(error)) {
    return error.message;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return 'An unexpected error occurred';
}

export function getErrorStatus(error: any): number | undefined {
  if (isApiError(error)) {
    return error.status;
  }

  return undefined;
}

export function logError(error: any, context?: string) {
  const errorMessage = getErrorMessage(error);
  const errorStatus = getErrorStatus(error);

  console.error(`[${context || 'App'}] Error:`, {
    message: errorMessage,
    status: errorStatus,
    error,
    timestamp: new Date().toISOString(),
  });

  // TODO: Send to external logging service
  // logToExternalService(error, context);
}

export function handleApiError(error: any, context?: string): ApiError {
  const parsedError = parseApiError(error);
  logError(parsedError, context);
  return parsedError;
}

// Error messages for common scenarios
export const ERROR_MESSAGES = {
  NETWORK_ERROR:
    'Unable to connect to the server. Please check your internet connection.',
  TIMEOUT: 'Request timed out. Please try again.',
  UNAUTHORIZED: 'You are not authorized to perform this action.',
  FORBIDDEN:
    'Access denied. You do not have permission to perform this action.',
  NOT_FOUND: 'The requested resource was not found.',
  SERVER_ERROR: 'Server error occurred. Please try again later.',
  VALIDATION_ERROR: 'Please check your input and try again.',
  UNKNOWN_ERROR: 'An unexpected error occurred. Please try again.',
} as const;

export function getFriendlyErrorMessage(error: any): string {
  const apiError = parseApiError(error);

  switch (apiError.code) {
    case 'NETWORK_ERROR':
      return ERROR_MESSAGES.NETWORK_ERROR;
    case 'TIMEOUT':
      return ERROR_MESSAGES.TIMEOUT;
    case 'UNAUTHORIZED':
    case 'HTTP_401':
      return ERROR_MESSAGES.UNAUTHORIZED;
    case 'FORBIDDEN':
    case 'HTTP_403':
      return ERROR_MESSAGES.FORBIDDEN;
    case 'NOT_FOUND':
    case 'HTTP_404':
      return ERROR_MESSAGES.NOT_FOUND;
    case 'SERVER_ERROR':
    case 'HTTP_500':
    case 'HTTP_502':
    case 'HTTP_503':
    case 'HTTP_504':
      return ERROR_MESSAGES.SERVER_ERROR;
    case 'VALIDATION_ERROR':
    case 'HTTP_400':
      return ERROR_MESSAGES.VALIDATION_ERROR;
    default:
      return apiError.message || ERROR_MESSAGES.UNKNOWN_ERROR;
  }
}
