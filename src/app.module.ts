import { Module } from '@nestjs/common';
import { createObserveModule } from '@nestjs/observe';
import { AuthModule } from './auth/auth.module';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { UsersModule } from './modules/users/users.module';
import appConfig from './config/app.config';
import databaseConfig from './config/database.config';
import { envValidationSchema } from './config/env.validation';
import { APP_FILTER } from '@nestjs/core';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { AppController } from './app.controller';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
import { NestModule } from '@nestjs/common';
import { MiddlewareConsumer } from '@nestjs/common';
import { LoggingMiddleware } from './common/middleware/logging.middleware';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';
import { AiModule } from './modules/ai/ai.module';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    // ConfigModule để load các enviroment variables từ file .env
    ConfigModule.forRoot({
      isGlobal: true, // cho phép inject ConfigService ở các module khác mà không cần import lại ConfigModule

      cache: true, // cho phép cache các enviroment variables để tránh việc đọc file .env quá nhiều lần

      envFilePath: '.env', // xác định file môi trường

      load: [ // load các custom configuration
        appConfig,
        databaseConfig,
      ],

      validationSchema: envValidationSchema, // kiểm tra enviroment variables trước khi ứng dụng khởi động hoàn chỉnh

      validationOptions: {
        libraryOptions: {
          abortEarly: false, // cho phép joi trả về nhiều lỗi cấu hình trong 1 lần thay vì dừng lỗi ở đầu tiên
          allowUnknown: true, // cho phép joi chấp nhận các enviroment variables không được khai báo trong schema
        },
      },
    }),

    // MongooseModule để connect đến MongoDB
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => ({
        uri: configService.getOrThrow<string>('database.uri'),
        serverSelectionTimeoutMS: 5000, // giới hạn thời gian mongoose chờ chọn MongoDB server trong mỗi lần thử kết nối là khoảng 5 giây. NestJS vẫn có thể retry theo cấu hìn của MongooseModule, vì vậy tổng thời gian khởi động có thể lâu hơn
      })
    }),
    // AuthModule để xử lý các request liên quan đến authentication và authorization
    AuthModule,
    UsersModule,
    AiModule,
  ],
  controllers: [AppController],
  providers: [
    {
      provide: APP_FILTER,
      useClass: AllExceptionsFilter,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: TransformInterceptor,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: LoggingInterceptor,
    }
  ],
})

export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(LoggingMiddleware).forRoutes('*')
  }
}
