import { ExceptionFilter, ArgumentsHost, HttpStatus, HttpException, Logger, Catch } from "@nestjs/common";
import { ErrorResponse } from "../interfaces/error-response.interface";
import type { Response, Request } from "express";

@Catch() // bắt mọi loại exception được chuyển đến: HTTP Exception, JavaScript Error, TypeError, Database Error, Runtime Error
export class AllExceptionsFilter implements ExceptionFilter {
    private readonly logger = new Logger(AllExceptionsFilter.name);

    catch(exception: unknown, host: ArgumentsHost): void {
        const ctx = host.switchToHttp();

        const response = ctx.getResponse<Response>();
        const request = ctx.getRequest<Request>();

        // khởi tạo giá trị lỗi mặc định
        let statusCode = HttpStatus.INTERNAL_SERVER_ERROR;
        let message: string | string[] = 'Internal server error';
        let error = 'Internal server error';

        if (exception instanceof HttpException) {
            statusCode = exception.getStatus();
            const exceptionResponse = exception.getResponse()

            if (typeof exceptionResponse === "string") {
                message = exceptionResponse;
                error = exception.name;
            } else {
                const exceptionBody = exceptionResponse as {
                    message?: string | string[];
                    error?: string
                }

                message = exceptionBody.message ?? exception.message
                error = exceptionBody.error ?? exception.name
            }
        }

        if (statusCode >= 500) {
            this.logger.error(
                `${request.method} ${request.path} - ${statusCode}`,
                exception instanceof Error ? exception.stack : undefined,
            )

            message = "Internal server error";
            error = "Internal server error";
        }

        const errorResponse: ErrorResponse = {
            success: false,
            statusCode,
            message,
            error,
            timestamp: new Date().toISOString(),
            path: request.path,
            method: request.method,
        }

        response.status(statusCode).json(errorResponse);

    }
}
