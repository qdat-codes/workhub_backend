import { NestMiddleware } from "@nestjs/common";
import { RequestWithId } from "../interfaces/request.interface";
import { randomUUID } from "crypto";
import { Logger } from "@nestjs/common";
import { Response, NextFunction } from "express";
import { Injectable } from "@nestjs/common";

@Injectable()
export class LoggingMiddleware implements NestMiddleware {
    private readonly logger = new Logger(LoggingMiddleware.name); // logger để log các message

    use(req: RequestWithId, res: Response, next: NextFunction): void {
        const requestId = randomUUID() // tạo id duy nhất cho request
        const { method, originalUrl } = req
        const startTime = performance.now() // lấy thời gian bắt đầu của request

        req.requestId = requestId

        res.setHeader('X-Request-ID', requestId) // trả request id về cho client
        // this.logger.log(`[${requestId}] Incoming ${method} ${originalUrl}`)

        res.once('finish', () => { // ghi log khi HTTP response đã được gửi xong từ phía server, kể cả khi request bị Guard từ chối hoặc Validation Pipe báo lỗi
            const duration = (performance.now() - startTime).toFixed(2)
            const statusCode = res.statusCode

            const message = `[${requestId}] ${method} ${originalUrl} ${statusCode} ${duration}ms`

            if (statusCode >= 500) {
                this.logger.error(message)
            } else if (statusCode >= 400) {
                this.logger.warn(message)
            } else {
                this.logger.log(message)
            }
        })

        next() // chuyển request đến thành phần xử lý tiếp theo
    }
}
