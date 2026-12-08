import { Injectable, OnModuleInit } from '@nestjs/common';
import { UserResponseDto } from '../users/dto/user-response.dto';
import { RegisterDto } from './dto/register.dto';
import { UsersService } from '../users/users.service';
import { HashingService } from '../../common/hashing/hashing.service';
import { randomUUID } from 'crypto';
import { LoginDto } from './dto/login.dto';
import { LoginResponseDto } from './dto/login-response.dto';
import { TokenService } from './services/token.service';
import { UnauthorizedException, } from '@nestjs/common';
import { toResponse } from '../users/mapper/users.mapper';

@Injectable()
export class AuthService implements OnModuleInit {
    private dummyPasswordHash!: string;

    constructor(
        private readonly usersService: UsersService,
        private readonly hashingService: HashingService,
        private readonly tokenService: TokenService
    ) { }

    async onModuleInit(): Promise<void> {
        this.dummyPasswordHash = await this.hashingService.hash(randomUUID());
    }

    async register(dto: RegisterDto): Promise<UserResponseDto> {
        const hashedPassword = await this.hashingService.hash(dto.password);

        const user = await this.usersService.createUser({
            email: dto.email,
            fullName: dto.fullName,
            password: hashedPassword,
        });

        return user;
    }

    async login(dto: LoginDto): Promise<LoginResponseDto> {
        // 1. Find user with password hash
        const user = await this.usersService.findUserByEmailWithPassword(dto.email);

        // 2. Verify password   
        const passwordHash = user?.password ?? this.dummyPasswordHash;

        const isPasswordValid = await this.hashingService.compare(dto.password, passwordHash);

        // 3. Validate credentials
        if (!user || !isPasswordValid) {
            throw new UnauthorizedException('Invalid credentials');
        }

        // 4. Validate account status
        if (!user.isActive) {
            throw new UnauthorizedException('Account is not active');
        }

        const userId = user.id;

        // 5. Genrate JWT tokens
        const tokens = await this.tokenService.generateTokenPair(userId);

        // 6. Update last login timestamp
        const updatedUser = await this.usersService.updateLastLoginAt(userId);

        if (!updatedUser || !updatedUser.isActive) {
            throw new UnauthorizedException('Invalid email or password');
        }

        // 7.  return login response
        return {
            ...tokens,
            user: toResponse(updatedUser),
        }
    }
}   
