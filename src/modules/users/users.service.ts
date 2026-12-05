import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { UserDocument } from './schemas/users.schema';
import { CreateUserDto } from './dto/create-user.dto';
import { UserRepository } from './repositories/user.repository';
import { UserResponseDto } from './dto/user-response.dto';

@Injectable()
export class UsersService {
    constructor(private readonly userRepository: UserRepository) { }

    async createUser(data: CreateUserDto): Promise<UserResponseDto> {
        const email = data.email.trim().toLowerCase();

        const existingUser = await this.userRepository.findUserByEmail(email);

        if (existingUser) {
            throw new ConflictException('Email already exists');
        }

        try {
            const user = await this.userRepository.createUser({
                ...data,
                email // ghi đè email bằng bản đã chuẩn hóa
            });

            return this.toResponse(user);
        } catch (error) {
            if (typeof error === 'object' && error !== null && 'code' in error && error.code === 11000) {
                throw new ConflictException('Email already exists');
            }
            throw error;
        }
    }

    async findUserByEmail(email: string): Promise<UserResponseDto> {
        const user = await this.userRepository.findUserByEmail(email);
        if (!user) {
            throw new NotFoundException('User not found');
        }
        return this.toResponse(user);
    }

    async findAllUsers(): Promise<UserResponseDto[]> {
        const users = await this.userRepository.findAllUsers();
        if (!users) {
            return [];
        }
        return users.map(user => this.toResponse(user));
    }

    async findUserByUserId(userId: string): Promise<UserResponseDto> {
        const user = await this.userRepository.findUserByUserId(userId);
        if (!user) {
            throw new NotFoundException('User not found');
        }
        return this.toResponse(user);
    }

    async findUserByEmailWithPassword(email: string): Promise<UserResponseDto> {
        const user = await this.userRepository.findUserByEmailWithPassword(email);
        if (!user) {
            throw new NotFoundException('User not found');
        }
        return this.toResponse(user);
    }

    async updateLastLoginAt(userId: string): Promise<void> {
        await this.userRepository.updateLastLoginAt(userId);
    }

    // mapper to response dto
    private toResponse(user: UserDocument): UserResponseDto {
        const { _id, email, fullName, isActive, isEmailVerified, lastLoginAt, createdAt, updatedAt } = user;
        return {
            id: _id.toString(),
            email: email,
            fullName: fullName,
            isActive: isActive,
            isEmailVerified: isEmailVerified,
            lastLoginAt: lastLoginAt,
            createdAt: createdAt,
            updatedAt: updatedAt,
        }
    }

}
