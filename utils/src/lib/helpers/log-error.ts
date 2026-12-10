import { Logger } from '@nestjs/common';

const LOGGED_ENVIRONMENTS = new Set(['development', 'staging', 'production']);

const shouldLog = LOGGED_ENVIRONMENTS.has(process.env['NODE_ENV'] ?? '');

export function logError(error: unknown, context: string = 'Error'): void {
  if (!shouldLog) return;

  const logger = new Logger(context);

  if (error instanceof Error) {
    logger.error(`${error.message}\n${error.stack}`);
  } else if (typeof error === 'object' && error !== null) {
    logger.error(JSON.stringify(error, null, 2));
  } else {
    logger.error(String(error));
  }
}
