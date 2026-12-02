import { Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { OpenAI } from 'openai';
import { ChatRequestDto } from './dto/chat-request.dto';
import { ChatResponseDto } from './dto/chat-response.dto';

@Injectable()
export class AiService {
    private readonly logger = new Logger(AiService.name);
    private readonly client: OpenAI; // SDK giao tiếp với OpenAI API
    private readonly model: string; // model AI được sử dụng

    constructor(private readonly configService: ConfigService) { // confiService: lấy dữ liệu từ file .env
        this.client = new OpenAI({
            apiKey: this.configService.getOrThrow<string>('OPENAI_API_KEY'), timeout: 30000, maxRetries: 1,
        })

        this.model = this.configService.getOrThrow<string>('OPENAI_MODEL'); 
    }

    async chat(dto: ChatRequestDto): Promise<ChatResponseDto> {
        try {
            const response = await this.client.responses.create({
                model: this.model,
                // định hướng vai trò và nhiệm vụ của AI
                instructions: ` 
                You are WorkHub AI Assistant.
                Help users manage tasks, projects,
                productivity and time management.
              `,
                input: dto.message, // nội dung client gửi lên
                max_output_tokens: 1000, // giới hạn token đầu ra
                store: false // không lưu response dưới dạng đối tượng để truy xuất lại 
            })

            return {
                message: response.output_text,
                model: response.model,
                totalTokens: response.usage?.total_tokens ?? 0, 
            }
        }
        catch (error) {
            this.logger.error("OpenAI request failed", error instanceof Error ? error.message : 'Unknown error');
            throw new ServiceUnavailableException('AI service is temporarily unavailable',);
        }
    }
}
