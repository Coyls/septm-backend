export const ErrorCode = {
  EMAIL_ALREADY_IN_USE: 'EMAIL_ALREADY_IN_USE',
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  BAD_REQUEST: 'BAD_REQUEST',
  UNAUTHORIZED: 'UNAUTHORIZED',
  FORBIDDEN: 'FORBIDDEN',
  NOT_FOUND: 'NOT_FOUND',
  CONFLICT: 'CONFLICT',
  INTERNAL_ERROR: 'INTERNAL_ERROR',
} as const;

export type ErrorCode = (typeof ErrorCode)[keyof typeof ErrorCode];

export const ERROR_MESSAGE = {
  INTERNAL: 'Internal server error',
  VALIDATION: 'Request validation failed',
  GENERIC: 'Request failed',
  CONFLICT: 'Conflict',
} as const;

export type ErrorMessage = (typeof ERROR_MESSAGE)[keyof typeof ERROR_MESSAGE];

export const DEFAULT_CODE_BY_STATUS: Record<
  number,
  (typeof ErrorCode)[keyof typeof ErrorCode]
> = {
  400: ErrorCode.BAD_REQUEST,
  401: ErrorCode.UNAUTHORIZED,
  403: ErrorCode.FORBIDDEN,
  404: ErrorCode.NOT_FOUND,
  409: ErrorCode.CONFLICT,
  500: ErrorCode.INTERNAL_ERROR,
};

export type DefaultCodeByStatus = (typeof DEFAULT_CODE_BY_STATUS)[number];

export type ErrorResponse = {
  statusCode: number;
  code: ErrorCode;
  message: string;
  details?: string[];
  requestId: string;
  path: string;
  timestamp: string;
};
