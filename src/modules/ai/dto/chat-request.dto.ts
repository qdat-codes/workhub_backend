import { ApiProperty } from "@nestjs/swagger";
import { IsString, IsNotEmpty, MaxLength } from "class-validator";

export class ChatRequestDto {
    @ApiProperty({
        description: "Message sent to AI Assistant",
        example: "How can I improve my productivity?",
        maxLength: 4000,
    })

    @IsString()
    @IsNotEmpty()
    @MaxLength(4000)
    message: string
}
