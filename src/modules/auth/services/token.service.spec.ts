import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { TokenService } from './token.service';
import { JwtPayload } from '../interfaces/jwt-payload.interface';

describe('TokenService', () => {
    let service: TokenService;
    let jwtService: JwtService;

    const userId = '6b12901ce91c483eee149b9a'

    const config = {
        jwt: {
            accessSecret: 'accessSecret',
            refreshSecret: 'refreshSecret',
            accessExpiresIn: 900,
            refreshExpiresIn: 604800,
            issuer: 'workhub-api',
            audience: 'workhub-client',
        }
    }

    beforeEach(() => {
        jwtService = new JwtService()

        const configService = new ConfigService(config)

        service = new TokenService(jwtService, configService)
    })

    it('should generate a token pair', async () => {
        const result = await service.generateTokenPair(userId)

        expect(result.accessToken).toBeDefined()
        expect(result.refreshToken).toBeDefined()
        expect(result.tokenType).toBe('Bearer')
    })

    it('should generate a valid access token', async () => {
        const token = await service.generateAccessToken(userId)

        const payload = await jwtService.verifyAsync<JwtPayload>(token, {
            secret: config.jwt.accessSecret,
            algorithms: ['HS256'],
            issuer: config.jwt.issuer,
            audience: config.jwt.audience,
        })

        expect(payload.sub).toBe(userId)
        expect(payload.type).toBe('access')
        expect(payload.exp! - payload.iat!).toBe(900)
    })

    it('should generate a valid refresh token', async () => {
        const token = await service.generateRefreshToken(userId)

        const payload = await jwtService.verifyAsync<JwtPayload>(token, {
            secret: config.jwt.refreshSecret,
            algorithms: ['HS256'],
            issuer: config.jwt.issuer,
            audience: config.jwt.audience,
        })

        expect(payload.sub).toBe(userId)
        expect(payload.type).toBe('refresh')
        expect(payload.exp! - payload.iat!).toBe(604800)
    })

    it('should reject refresh token with access secret', async () => {
        const token = await service.generateRefreshToken(userId)

        await expect(jwtService.verifyAsync<JwtPayload>(token, {
            secret: config.jwt.accessSecret,
            algorithms: ['HS256'],
        })).rejects.toThrow()
    })

    it('should generate unique JWT IDs', async () => {
        const first = await service.generateAccessToken(userId)
        const second = await service.generateAccessToken(userId)

        const firstPayload = jwtService.decode<JwtPayload>(first)
        const secondPayload = jwtService.decode<JwtPayload>(second)

        expect(firstPayload.jti).not.toBe(secondPayload.jti)
    })

    it('should include session ID when provided', async () => {
        const sessionId = 'session-123'
        const token = await service.generateAccessToken(userId, sessionId)
        const payload = await jwtService.verifyAsync<JwtPayload>(token, {
            secret: config.jwt.accessSecret,
            algorithms: ['HS256'],
            issuer: config.jwt.issuer,
            audience: config.jwt.audience,
        })

        expect(payload.sid).toBe(sessionId)
    })
})
