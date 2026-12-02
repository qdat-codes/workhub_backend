import {
    Body, Controller, HttpCode, HttpStatus, Post,
} from '@nestjs/common';

import {
    ApiTags, ApiOperation, ApiOkResponse, ApiBadRequestResponse, ApiServiceUnavailableResponse,
} from '@nestjs/swagger';

import { AiService } from './ai.service';
import { ChatRequestDto } from './dto/chat-request.dto';
import { ChatResponseDto } from './dto/chat-response.dto';

@ApiTags('AI Assistant')
@Controller('ai')
export class AiController {
    constructor(private readonly aiService: AiService) { }

    @Post("chat")
    @HttpCode(HttpStatus.OK)
    @ApiOperation({ summary: "Chat with WorkHub AI Assistant" })
    @ApiOkResponse({ type: ChatResponseDto })
    @ApiBadRequestResponse({ description: "Invalid request data" })
    @ApiServiceUnavailableResponse({ description: "AI service unavailable" })
    async chat(@Body() dto: ChatRequestDto): Promise<ChatResponseDto> {
        return this.aiService.chat(dto);
    }
}
