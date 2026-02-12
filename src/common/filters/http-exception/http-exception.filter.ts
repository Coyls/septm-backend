import type { ArgumentsHost } from '@nestjs/common';
import {
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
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

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const req = ctx.getRequest<Request>();
    const res = ctx.getResponse<Response>();
    const timestamp = new Date().toISOString();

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

    res.status(statusCode).json(body);
  }
}
