import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose"
import { HydratedDocument } from "mongoose"

export type UserDocument = HydratedDocument<User> // định nghĩa _id, createdAt, updatedAt

@Schema({
    collection: "users",
    timestamps: true,
    versionKey: false,
})

export class User {
    @Prop({ required: true, unique: true, lowercase: true, trim: true })
    email!: string

    @Prop({ required: true, select: false })
    password!: string

    @Prop({ required: true })
    fullName!: string

    @Prop({ default: true })
    isActive!: boolean

    @Prop({ default: false })
    isEmailVerified!: boolean

    @Prop({ type: Date, default: null })
    lastLoginAt!: Date | null

    @Prop({ type: Date, default: null })
    createdAt!: Date

    @Prop({ type: Date, default: null })
    updatedAt!: Date
}

export const UserSchema = SchemaFactory.createForClass(User)
