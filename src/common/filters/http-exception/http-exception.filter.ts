import type { ArgumentsHost, LoggerService } from '@nestjs/common';
import {
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { SentryExceptionCaptured } from '@sentry/nestjs';
import type { Request, Response } from 'express';
import {
  DEFAULT_CODE_BY_STATUS,
  ERROR_MESSAGE,
  ErrorMessage,
  ErrorResponse,
} from 'src/common/errors/error';
import { ErrorCode } from '../../errors/error';

type Payload = string | object | undefined;

type ObjectPayloadWithMessage = { message?: string | string[] };

const getMessagePayload = (payload: Payload): string[] => {
  switch (typeof payload) {
    case 'object': {
      if (payload === null) return [];
      const msg = (payload as ObjectPayloadWithMessage).message;
      if (msg === undefined) return [];
      return Array.isArray(msg) ? msg : [msg];
    }
    case 'string':
      return [payload];
    case 'number':
    case 'bigint':
    case 'boolean':
    case 'symbol':
    case 'undefined':
    case 'function':
    default:
      return [];
  }
};

const getErrorMessage = (statusCode: HttpStatus): ErrorMessage => {
  if (statusCode === HttpStatus.INTERNAL_SERVER_ERROR) {
    return ERROR_MESSAGE.INTERNAL;
  }
  return ERROR_MESSAGE.GENERIC;
};

// TODO: Create specific filter to Domain and simplify logic
@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  constructor(
    private readonly logger: LoggerService = new Logger(
      HttpExceptionFilter.name,
    ),
  ) {}

  @SentryExceptionCaptured()
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const req = ctx.getRequest<Request>();
    const res = ctx.getResponse<Response>();
    const timestamp = new Date().toISOString();
    const isDev = process.env.NODE_ENV !== 'production';

    const {
      statusCode,
      payload,
    }: { statusCode: HttpStatus; payload: Payload } =
      exception instanceof HttpException
        ? {
            statusCode: exception.getStatus() as HttpStatus,
            payload: exception.getResponse(),
          }
        : {
            statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
            payload: undefined,
          };

    const payloadMessages = getMessagePayload(payload);

    const body: ErrorResponse = {
      statusCode,
      code: DEFAULT_CODE_BY_STATUS[statusCode] ?? ErrorCode.INTERNAL_ERROR,
      message: getErrorMessage(statusCode),
      details: payloadMessages,
      requestId: req.requestId,
      path: req.originalUrl ?? req.url,
      timestamp,
    };

    if (isDev) {
      const appStack =
        exception instanceof Error
          ? exception.stack
              ?.split('\n')
              .slice(1)
              .filter(
                (l) => !l.includes('node_modules') && !l.includes('node:'),
              )
              .join('\n')
          : undefined;

      const line =
        `${req.method} ${req.originalUrl ?? req.url} → ${statusCode}` +
        (exception instanceof Error
          ? ` | ${exception.name}: ${exception.message}`
          : '') +
        (appStack ? `\n${appStack}` : '');

      this.logger.error(line);
    }

    res.status(statusCode).json(body);
  }
}
