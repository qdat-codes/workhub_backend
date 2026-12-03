export class UserResponseDto {
    id!: string
    email!: string
    fullName!: string
    isActive!: boolean
    isEmailVerified!: boolean
    lastLoginAt?: Date | null
    createdAt!: Date
    updatedAt!: Date
}
