import { CallHandler, ExecutionContext, NestInterceptor } from "@nestjs/common";
import { ApiResponse } from "../interfaces/api-response.interface";
import { map, Observable } from "rxjs";
import { Reflector } from "@nestjs/core";
import { RESPONSE_MESSAGE_KEY } from "../decorators/response-message.decorator";
import { Injectable } from "@nestjs/common";

@Injectable()
export class TransformInterceptor<T> implements NestInterceptor<T, ApiResponse<T | null>> {
    constructor(private readonly reflector: Reflector) { }


    intercept(context: ExecutionContext, next: CallHandler): Observable<ApiResponse<T | null>> {
        const ctx = context.switchToHttp()

        const request = ctx.getRequest()
        const response = ctx.getResponse()

        const message = this.reflector.getAllAndOverride<string>(RESPONSE_MESSAGE_KEY, [context.getHandler(), context.getClass()]) ?? "Success";

        return next.handle().pipe(map((data) => ({
            success: true,
            statusCode: response.statusCode,
            message: message,
            data: data ?? null,
            timestamp: new Date().toISOString(),
            path: request.originalUrl
        })))
    }
}
