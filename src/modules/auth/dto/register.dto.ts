import { ApiProperty } from "@nestjs/swagger"
import { Transform } from "class-transformer"
import { IsEmail, IsNotEmpty, IsString, MaxLength, MinLength } from "class-validator"

export class RegisterDto {
    @ApiProperty({
        example: "developer@workhub.com",
        description: "User email address",
    })
    @Transform(({ value }) => typeof value === 'string' ? value.toLowerCase() : value) 
    @IsEmail()
    @MaxLength(255)
    email!: string

    @ApiProperty({
        example: "WorkHub@123",
        description: "User password",
        minLength: 8,
        maxLength: 72,
        writeOnly: true,
        format: "password",
    })
    @IsString()
    @IsNotEmpty()
    @MinLength(8)
    @MaxLength(72)
    password!: string

    @ApiProperty({
        example: "WorkHub Developer",
        description: "User full name",
        minLength: 2,
        maxLength: 100,
    })
    @Transform(({ value }) => typeof value === 'string' ? value.trim() : value)
    @IsString()
    @IsNotEmpty()
    @MinLength(2)
    @MaxLength(100)
    fullName!: string

}
