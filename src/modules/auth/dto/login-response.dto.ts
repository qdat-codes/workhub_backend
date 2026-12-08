import { UserResponseDto } from '../../users/dto/user-response.dto'
import { ApiProperty } from '@nestjs/swagger'

export class LoginResponseDto {
    @ApiProperty({
        description: 'JWT access token',
        example: 'eyJhbGciOiJIUzI1NiIs...',
    })
    accessToken!: string

    @ApiProperty({
        description: 'JWT refresh token',
        example: 'eyJhbGciOiJIUzI1NiIs...',
    })
    refreshToken!: string

    @ApiProperty({
        description: 'Bearer',
        enum: ['Bearer'],
    })
    tokenType!: string

    @ApiProperty({
        example: 900,
        description: "Access token lifetime in seconds",
    })
    expiresIn!: number

    @ApiProperty({
        description: 'User information',
        type: UserResponseDto,
    })
    user!: UserResponseDto
}
