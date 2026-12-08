import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { User } from "../schemas/users.schema";
import { CreateUserDto } from "../dto/create-user.dto";
import { UserDocument } from "../schemas/users.schema";

export class UserRepository {
    constructor(@InjectModel(User.name) private readonly userModel: Model<User>) { }

    async createUser(data: CreateUserDto): Promise<UserDocument> {
        return this.userModel.create(data);
    }

    async findAllUsers(): Promise<UserDocument[] | null> {
        const users = await this.userModel.find().exec();
        if (!users) {
            return null;
        }
        return users;
    }

    async findUserByEmail(email: string): Promise<UserDocument | null> {
        return this.userModel.findOne({ email: email.trim().toLowerCase() });
    }

    async findUserByEmailWithPassword(email: string): Promise<UserDocument | null> {
        return this.userModel.findOne({ email: email.trim().toLowerCase() }).select('+password').exec();
        // do schema đã khai báo select: false nên khi Login phải sử dụng select
    }

    async findUserByUserId(userId: string): Promise<UserDocument | null> {
        return this.userModel.findById(userId).exec();
    }

    async updateLastLoginAt(userId: string): Promise<UserDocument | null> {
        return this.userModel.findByIdAndUpdate(userId, { $set: { lastLoginAt: new Date() } }, { new: true }).exec();
    }
}
