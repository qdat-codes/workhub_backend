import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { User, UserDocument } from './users.schema';
import { Model } from 'mongoose';
import { CreateUserDto } from './dto/create-user.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
    constructor(@InjectModel(User.name) private readonly userModel: Model<UserDocument>) { }

    async createUser(dto: CreateUserDto): Promise<UserDocument> {
        const user = new this.userModel({
            email: dto.email,
            fullName: dto.name,
            passwordHash: await bcrypt.hash(dto.password, 10),
        })
        return user.save()
    }
}
