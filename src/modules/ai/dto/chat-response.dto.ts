import { ApiProperty } from "@nestjs/swagger";

export class ChatResponseDto {
    @ApiProperty()
    message: string

    @ApiProperty()
    model: string

    @ApiProperty()
    totalTokens: number
}
