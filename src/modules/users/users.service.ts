import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UserRepository } from './repositories/users.repository';
import { UserResponseDto } from './dto/user-response.dto';
import { toResponse } from './mapper/users.mapper';
import { UserDocument } from './schemas/users.schema';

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

            return toResponse(user);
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
        return toResponse(user);
    }

    async findAllUsers(): Promise<UserResponseDto[]> {
        const users = await this.userRepository.findAllUsers();
        if (!users) {
            return [];
        }
        return users.map(user => toResponse(user));
    }

    async findUserByUserId(userId: string): Promise<UserResponseDto> {
        const user = await this.userRepository.findUserByUserId(userId);
        if (!user) {
            throw new NotFoundException('User not found');
        }
        return toResponse(user);
    }

    async findUserByEmailWithPassword(email: string): Promise<UserResponseDto> {
        const user = await this.userRepository.findUserByEmailWithPassword(email);
        if (!user) {
            throw new NotFoundException('User not found');
        }
        return toResponse(user);
    }

    async updateLastLoginAt(userId: string): Promise<UserDocument | null> {
        return this.userRepository.updateLastLoginAt(userId);
    }

}
