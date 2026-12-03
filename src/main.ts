import { NestFactory } from '@nestjs/core';
import { AppModule, ObserveInstrument } from './app.module';
import { ConfigService } from '@nestjs/config';
import { Logger, ValidationPipe } from '@nestjs/common';
import { setupSwagger } from './config/swagger.config';
import { VersioningType } from '@nestjs/common';

async function bootstrap() {
  // khởi tạo module và dependencies
  const app = await NestFactory.create(AppModule, {
    instrument: ObserveInstrument,
  });

  const configService = app.get(ConfigService); // đọc enviroment variables từ file .env
  const logger = new Logger('Bootstrap');


  // GLOBAL CONFIGURATION (pipes, prefix, versioning, cors, filters, etc.)
  // Global API prefix
  app.setGlobalPrefix(configService.getOrThrow<string>('app.apiPrefix'));

  // API Versioning 
  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: configService.getOrThrow<string>('app.apiVersion'),
  })

  // CORS
  app.enableCors({
    origin: configService.getOrThrow<string>('app.corsOrigin'),
    credentials: true,
  });

  // global validation pipe
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true, // loại bỏ field không có validation decorator trong DTO
    forbidNonWhitelisted: true, // trã lỗi 400 nếu request chứa field không được phép, thay vì âm thầm loại bỏ
    transform: true, // chuyển plain object thành DTO instance và hỗ trợ chuyển đổi primitive của route parameters
    transformOptions: {
      enableImplicitConversion: true, // không tự động ép kiểu thuộc tính DTO dựa trên metadata 
    },
    forbidUnknownValues: true, // từ chối các đối tượng mà validator không có metadata phù hợp
  }))

  // graceful shutdown
  app.enableShutdownHooks();

  // setup swagger
  setupSwagger(app);

  const port = configService.getOrThrow<number>('app.port');

  await app.listen(port);

  logger.log(`Server is running on port ${port}`);
}
void bootstrap();
