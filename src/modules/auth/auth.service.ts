import { Injectable } from '@nestjs/common';
import { UserResponseDto } from '../users/dto/user-response.dto';
import { RegisterDto } from './dto/register.dto';
import { UsersService } from '../users/users.service';
import { HashingService } from '../../common/hashing/hashing.service';

@Injectable()
export class AuthService {
    constructor(
        private readonly usersService: UsersService,
        private readonly hashingService: HashingService,
    ) { }

    async register(dto: RegisterDto): Promise<UserResponseDto> {
        const hashedPassword = await this.hashingService.hash(dto.password);

        const user = await this.usersService.createUser({
            email: dto.email,
            fullName: dto.fullName,
            password: hashedPassword,
        });

        return user;
    }
}   
