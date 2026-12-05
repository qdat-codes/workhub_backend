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
        return this.usersService.findUserByUserId(user_id)
    }

    @Get('email/:email')
    @ResponseMessage('User fetched successfully')
    async getUserByEmail(@Param('email') email: string) {
        return this.usersService.findUserByEmail(email)
    }

    @Get('email-with-password/:email')
    @ResponseMessage('User fetched successfully')
    async getUserByEmailWithPassword(@Param('email') email: string) {
        return this.usersService.findUserByEmailWithPassword(email)
    }

}
