import { IsString, IsNotEmpty, MaxLength, IsEmail, MinLength } from 'class-validator'

export class CreateUserDto {
    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    fullName: string

    @IsEmail()
    email: string


    @IsString()
    @MinLength(8)
    @MaxLength(64)
    password: string
}
