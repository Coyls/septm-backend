export const HTTP_ERROR_LABEL = {
  INTERNAL_SERVER_ERROR: 'Internal Server Error',
} as const;

export type HttpErrorLabel =
  (typeof HTTP_ERROR_LABEL)[keyof typeof HTTP_ERROR_LABEL];
