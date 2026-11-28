import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { User, UserDocument } from './users.schema';
import { Model } from 'mongoose';
import { CreateUserDto } from './dto/create-user.dto';
import * as bcrypt from 'bcrypt';
import { NotFoundException } from '@nestjs/common';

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

    async findAllUsers(): Promise<UserDocument[]> {
        return this.userModel.find()
    }

    async findUserById(user_id: string): Promise<UserDocument> {
        const user = await this.userModel.findById(user_id)
        if (!user) {
            throw new NotFoundException('User not found')
        }
        return user
    }
}
