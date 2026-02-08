import { ErrorCode } from './error-codes';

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
