import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { ConfigService } from "@nestjs/config";

@Module({
    imports: [
        // MongooseModule để connect đến MongoDB
        MongooseModule.forRootAsync({
            inject: [ConfigService],
            useFactory: async (configService: ConfigService) => ({
                uri: configService.getOrThrow<string>('database.uri'),
                serverSelectionTimeoutMS: 5000, // giới hạn thời gian mongoose chờ chọn MongoDB server trong mỗi lần thử kết nối là khoảng 5 giây. NestJS vẫn có thể retry theo cấu hình của MongooseModule, vì vậy tổng thời gian khởi động có thể lâu hơn
            })
        }),
    ]
})

export class DatabaseModule { }
