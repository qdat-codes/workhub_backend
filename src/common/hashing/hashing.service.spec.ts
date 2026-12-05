import { jest, describe, it, expect, beforeEach } from '@jest/globals';
import { ConfigService } from '@nestjs/config';
import { HashingService } from './hashing.service';
import { TestingModule, Test } from '@nestjs/testing';
import { BadRequestException } from '@nestjs/common';

describe('HashingService', () => {
  let service: HashingService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        HashingService,
        {
          provide: ConfigService,
          useValue: {
            getOrThrow: jest.fn().mockReturnValue(4),
          },
        },
      ],
    }).compile();

    service = module.get<HashingService>(HashingService);
  });

  it('should verify a correct password', async () => {
    const password = 'WorkHub@123';
    const hash = await service.hash(password);
    const result = await service.compare(password, hash);

    expect(result).toBe(true);
  });

  it('should generate different hashes', async () => {
    const password1 = 'WorkHub@123';

    const firstHash = await service.hash(password1);
    const secondHash = await service.hash(password1);

    expect(firstHash).not.toBe(secondHash);
  });

  it('should reject passwords exceeding 72 bytes', async () => {
    await expect(service.hash('a'.repeat(73))).rejects.toThrow(
      'Password must not exceed 72 bytes',
    );
  });

  it('should reject oversized UTF-8 passwords', async () => {
    await expect(service.hash('😊'.repeat(19))).rejects.toThrow(
      BadRequestException,
    );
  });
});
