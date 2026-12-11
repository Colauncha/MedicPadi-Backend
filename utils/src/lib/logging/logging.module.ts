import { DynamicModule, Module } from '@nestjs/common';
import { LoggerModule } from 'nestjs-pino';
import { join } from 'path';

/**
 * Pino-backed logger shared by every service.
 * - Console: human-readable output via pino-pretty (what `docker logs` shows).
 * - File: JSON lines in `${LOG_DIR}/<service>.N.log`, rotated daily or at 10 MB, 14 files kept.
 *   Inside containers this is /app/logs, bind-mounted to ./logs on the host via docker-compose.
 */
@Module({})
export class LoggingModule {
  static forRoot(serviceName: string): DynamicModule {
    const isDevelopment = process.env['NODE_ENV'] === 'development';
    const logDir = process.env['LOG_DIR'] || 'logs';

    return {
      module: LoggingModule,
      imports: [
        LoggerModule.forRoot({
          pinoHttp: {
            level: process.env['LOG_LEVEL'] || 'info',
            base: { service: serviceName },
            autoLogging: false,
            transport: {
              targets: [
                {
                  target: 'pino-pretty',
                  options: {
                    destination: 1,
                    colorize: true,
                    customColors: 'err:magenta,customLevel:cyan',
                    useOnlyCustomProps: false,
                    translateTime: 'SYS:standard',
                    ignore: 'pid,hostname,service,context',
                    messageFormat: '[{context}] {msg}',
                  },
                },
                {
                  target: 'pino-roll',
                  options: {
                    file: join(logDir, serviceName),
                    extension: '.log',
                    frequency: 'daily',
                    size: '10m',
                    limit: { count: 14 },
                    mkdir: true,
                  },
                },
              ],
            },
          },
        }),
      ],
      exports: [LoggerModule],
    };
  }
}
