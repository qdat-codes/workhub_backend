import { Body, Controller, Get, Post } from '@nestjs/common'
import { CreateUserDto } from './dto/create-user.dto'
import { ResponseMessage } from '../../common/decorators/response-message.decorator'
import { UsersService } from './users.service'
import { Param } from '@nestjs/common'

@Controller('users')
export class UsersController {
    constructor(private readonly usersService: UsersService) { }

    @Post()
    @ResponseMessage('User created successfully')
    async createUser(@Body() dto: CreateUserDto) {
        return this.usersService.createUser(dto)

    }

    @Get()
    @ResponseMessage('Users fetched successfully')
    async getUsers() {
        return this.usersService.findAllUsers()
    }

    @Get(':user_id')
    @ResponseMessage('User fetched successfully')
    async getUser(@Param('user_id') user_id: string) {
        return this.usersService.findUserById(user_id)
    }

}
