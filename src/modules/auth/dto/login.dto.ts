import { ApiProperty } from "@nestjs/swagger"
import { Transform } from "class-transformer"
import { IsEmail, IsNotEmpty, IsString, MaxLength } from "class-validator"

export class LoginDto {
    @ApiProperty({
        example: 'developer@workhub.com',
        description: 'User email address',
    })
    @Transform(({ value }) => typeof value === 'string' ? value.toLowerCase() : value)
    @IsEmail()
    @MaxLength(254)
    email!: string


    @ApiProperty({
        example: "WorkHub@123",
        description: 'User password',
        format: 'password',
        writeOnly: true,
        maxLength: 72,
    })
    @IsString()
    @IsNotEmpty()
    @MaxLength(72)
    password!: string
}
