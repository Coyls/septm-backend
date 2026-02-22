/**
 * Injection tokens for AuthModule providers.
 * Kept in a separate file to avoid circular dependency between auth.module and cookie.service.
 */
export const ACCESS_COOKIE_OPTIONS = Symbol('ACCESS_COOKIE_OPTIONS');
export const REFRESH_COOKIE_OPTIONS = Symbol('REFRESH_COOKIE_OPTIONS');
