import { Body, Controller, Post } from '@nestjs/common'
import { CreateUserDto } from './dto/create-user.dto'
import { ResponseMessage } from '../../common/decorators/response-message.decorator'
import { UsersService } from './users.service'

@Controller('users')
export class UsersController {
    constructor(private readonly usersService: UsersService) { }

    @Post()
    @ResponseMessage('User created successfully')
    async createUser(@Body() dto: CreateUserDto) {
        return this.usersService.createUser(dto)
    }
}
