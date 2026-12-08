import { JwtService } from '@nestjs/jwt'
import { ConfigService } from '@nestjs/config'
import { randomUUID } from 'crypto'
import { JwtPayload } from '../interfaces/jwt-payload.interface'
import { TokenPair } from '../interfaces/token-pair.interface'
import { Injectable } from '@nestjs/common'

@Injectable()
export class TokenService {
    private readonly accessSecret: string
    private readonly refreshSecret: string

    private readonly accessExpiresIn: number
    private readonly refreshExpiresIn: number

    private readonly issuer: string
    private readonly audience: string

    constructor(
        private readonly jwtService: JwtService,
        private readonly configService: ConfigService,
    ) {
        this.accessSecret = this.configService.getOrThrow<string>('jwt.accessSecret')

        this.refreshSecret = this.configService.getOrThrow<string>('jwt.refreshSecret')

        this.accessExpiresIn = this.configService.getOrThrow<number>('jwt.accessExpiresIn')

        this.refreshExpiresIn = this.configService.getOrThrow<number>('jwt.refreshExpiresIn')

        this.issuer = this.configService.getOrThrow<string>('jwt.issuer')

        this.audience = this.configService.getOrThrow<string>('jwt.audience')
    }

    async generateAccessToken(userId: string, sessionId?: string): Promise<string> {
        const payload: JwtPayload = { // dữ liệu dùng để đưa vào token
            sub: userId,
            type: 'access',
            jti: randomUUID(),
            ...(sessionId && { sid: sessionId })
        }

        return this.jwtService.signAsync(payload, {
            secret: this.accessSecret, // key dùng để ký JWT
            expiresIn: this.accessExpiresIn, // thời gian sống của token    
            algorithm: 'HS256', // thuật toán ký JWT
            issuer: this.issuer, // hệ thống cấp token
            audience: this.audience, // đối tượng sử dụng token
            // jwt tự động bổ sung iat và exp khi ký token
        })
    }

    async generateRefreshToken(userId: string, sessionId?: string): Promise<string> {
        const payload: JwtPayload = {
            sub: userId,
            type: 'refresh',
            jti: randomUUID(),
            ...(sessionId && { sid: sessionId })
        }

        return this.jwtService.signAsync(payload, {
            secret: this.refreshSecret,
            expiresIn: this.refreshExpiresIn,
            algorithm: 'HS256',
            issuer: this.issuer,
            audience: this.audience,
        })
    }

    async generateTokenPair(userId: string, sessionId?: string): Promise<TokenPair> {
        const [accessToken, refreshToken] = await Promise.all([
            this.generateAccessToken(userId, sessionId),
            this.generateRefreshToken(userId, sessionId),
        ])

        return {
            accessToken,
            refreshToken,
            tokenType: 'Bearer',
            expiresIn: this.accessExpiresIn,
        }
    }

}

