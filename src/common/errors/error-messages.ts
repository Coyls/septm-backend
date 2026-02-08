export const ERROR_MESSAGE = {
  INTERNAL: 'Internal server error',
  VALIDATION: 'Request validation failed',
  GENERIC: 'Request failed',
} as const;

export type ErrorMessage = (typeof ERROR_MESSAGE)[keyof typeof ERROR_MESSAGE];
