import { ConfigService } from "@nestjs/config";
import { BadRequestException, Injectable } from "@nestjs/common";
import * as bcrypt from 'bcrypt';

@Injectable()
export class HashingService {
    private readonly saltRounds: number;

    constructor(private readonly configService: ConfigService) {
        this.saltRounds = this.configService.getOrThrow<number>('jwt.saltRounds');
    }

    async hash(password: string): Promise<string> {
        if (Buffer.byteLength(password, 'utf-8') > 72) {
            throw new BadRequestException('Password must not exceed 72 bytes');
        }

        return bcrypt.hash(password, this.saltRounds);
    }

    async compare(password: string, hash: string): Promise<boolean> {
        if (Buffer.byteLength(password, 'utf-8') > 72) {
            return false;
        }

        return bcrypt.compare(password, hash);
    }
}
