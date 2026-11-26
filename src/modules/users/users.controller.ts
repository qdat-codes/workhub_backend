import { Body, Controller, Post } from '@nestjs/common'
import { CreateUserDto } from './dto/create-user.dto'

@Controller('users')
export class UsersController {
    @Post()
    createUser(@Body() dto: CreateUserDto) {
        return {
            message: 'Validation successful',
            data: {
                name: dto.name,
                email: dto.email,
            }
        }
    }
}
