import { Get } from "@nestjs/common";
import { BadRequestException, NotFoundException, UnauthorizedException, ConflictException, InternalServerErrorException } from "@nestjs/common";
import { Controller } from "@nestjs/common";

@Controller("app")
export class AppController {
    @Get("bad-request")
    badRequest() {
        throw new BadRequestException("Invalid request data");
    }

    @Get("not-found")
    notFound() {
        throw new NotFoundException("Project not found");
    }

    @Get("unauthorized")
    unauthorized() {
        throw new UnauthorizedException("Invalid access token");
    }

    @Get("conflict")
    conflict() {
        throw new ConflictException("Email already exists");
    }

    @Get("internal-error")
    internalError() {
        throw new InternalServerErrorException("Database connection failed");
    }
}
