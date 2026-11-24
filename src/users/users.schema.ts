import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose"
import { HydratedDocument } from "mongoose"

export type UserDocument = HydratedDocument<User> // định nghĩa _id, createdAt, updatedAt

@Schema({
    collection: "users",
    timestamps: true,
})

export class User {
    @Prop({ required: true, unique: true, lowercase: true, trim: true })
    email: string

    @Prop({ required: true, select: false })
    passwordHash: string

    @Prop({ required: true })
    fullName: string

    @Prop({ default: true })
    isActive: boolean
}

export const UserSchema = SchemaFactory.createForClass(User)
