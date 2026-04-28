export const ENV_DEFAULTS = {
  JWT_ACCESS_EXPIRES_IN: 15 * 60, // seconds
  JWT_REFRESH_EXPIRES_IN: 30 * 24 * 60 * 60, // seconds
  CRCF_EXPIRES_IN: 7 * 24 * 60 * 60, // seconds
  EMAIL_VERIFICATION_EXPIRES_IN: 72 * 60 * 60, // seconds
  PASSWORD_RESET_EXPIRES_IN: 60 * 60, // 1 hour in seconds
} as const;
