import {
    Injectable,
    NestInterceptor,
    ExecutionContext,
    CallHandler,
    Logger,
  } from '@nestjs/common';
  
  import { Observable, tap } from 'rxjs';
  import { RequestWithId } from '../interfaces/request.interface';
  
  @Injectable()
  export class LoggingInterceptor implements NestInterceptor {
    private readonly logger = new Logger(LoggingInterceptor.name);
  
    intercept(
      context: ExecutionContext,
      next: CallHandler,
    ): Observable<unknown> {
      if (context.getType() !== 'http') {
        return next.handle();
      }
  
      const request = context.switchToHttp().getRequest<RequestWithId>(); // cho phép interceptor truy cập thông tin của request hiện tại
  
      const requestId = request.requestId ?? 'unknown';
  
      const controller = context.getClass().name; // lấy tên của controller đang xử lý request
      const handler = context.getHandler().name; // lấy tên của handler đang xử lý request
  
      const startTime = performance.now();
  
      this.logger.debug(
        `[${requestId}] Executing ${controller}.${handler}`,
      );
  
      return next.handle().pipe( // handle request
        tap({
          complete: () => { // khi request hoàn tất
            const duration = (
              performance.now() - startTime
            ).toFixed(2);
  
            this.logger.debug(
              `[${requestId}] Completed ` +
              `${controller}.${handler} - ${duration}ms`,
            );
          },
  
          error: (error: unknown) => {
            const duration = (
              performance.now() - startTime
            ).toFixed(2);
  
            const errorName =
              error instanceof Error
                ? error.name
                : 'UnknownError';
  
            this.logger.warn(
              `[${requestId}] Failed ` +
              `${controller}.${handler} - ` +
              `${errorName} - ${duration}ms`,
            );
          },
        }),
      );
    }
}
