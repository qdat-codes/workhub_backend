import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { UsersModule } from '../users/users.module';
import { HashingModule } from '../../common/hashing/hashing.module';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { TokenService } from './services/token.service';

@Module({
  imports: [ConfigModule, UsersModule, HashingModule, JwtModule.registerAsync({
    imports: [ConfigModule],
    inject: [ConfigService],
    useFactory: (configService: ConfigService) => ({
      secret: configService.getOrThrow<string>('jwt.accessSecret'),
      signOptions: {
        algorithm: 'HS256',
        expiresIn: configService.getOrThrow<number>('jwt.accessExpiresIn'),
        issuer: configService.getOrThrow<string>('jwt.issuer'),
        audience: configService.getOrThrow<string>('jwt.audience'),
      },
    }),
  })],
  controllers: [AuthController],
  providers: [AuthService, TokenService]
})
export class AuthModule { }
