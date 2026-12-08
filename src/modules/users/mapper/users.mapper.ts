import { UserResponseDto } from "../dto/user-response.dto";
import { UserDocument } from '../schemas/users.schema';

export function toResponse(user: UserDocument): UserResponseDto {
    const { _id, email, password, fullName, isActive, isEmailVerified, lastLoginAt, createdAt, updatedAt } = user;
    return {
        id: _id.toString(),
        email: email,
        fullName: fullName,
        password: password,
        isActive: isActive,
        isEmailVerified: isEmailVerified,
        lastLoginAt: lastLoginAt,
        createdAt: createdAt,
        updatedAt: updatedAt,
    }
}
