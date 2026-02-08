import type { ErrorCode } from './error-codes';

export type ErrorResponse = {
  statusCode: number;
  code: ErrorCode;
  message: string;
  details?: string[];
  requestId: string;
  path: string;
  timestamp: string;
};
