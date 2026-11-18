import { Module } from '@nestjs/common';
import { createObserveModule } from '@nestjs/observe';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { UsersModule } from './modules/users/users.module';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    // ConfigModule để load các biến môi trường từ file .env
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    // MongooseModule để connect đến MongoDB
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => ({
        uri: configService.getOrThrow<string>('MONGODB_URI'),
      })
    }),
    // AuthModule để xử lý các request liên quan đến authentication và authorization
    AuthModule,
    UsersModule,
  ],
  // AppController để xử lý các request liên quan đến app
  controllers: [AppController],
  // AppService để xử lý các business logic liên quan đến app
  providers: [AppService],
})

export class AppModule { }
