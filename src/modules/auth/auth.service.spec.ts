import { Test } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
import { HashingService } from '../../common/hashing/hashing.service';
import { TokenService } from './services/token.service';
import { UnauthorizedException } from '@nestjs/common';
import { jest, describe, it, expect, beforeEach } from '@jest/globals';
import { toResponse } from '../users/mapper/users.mapper';
import { UserDocument } from '../users/schemas/users.schema';

describe('AuthService', () => {
  let service: AuthService;

  const userID = '6b12901ce91c483eee149b9a';
  const now = new Date();

  const mockUserDocument = {
    _id: { toString: () => userID },
    email: 'developer@workhub.com',
    fullName: 'Work Hub Developer',
    password: 'mock-password-hash',
    isActive: true,
    isEmailVerified: false,
    lastLoginAt: null as Date | null,
    createdAt: now,
    updatedAt: now,
  } as unknown as UserDocument;

  const mockUserWithPassword = {
    id: userID,
    email: mockUserDocument.email,
    fullName: mockUserDocument.fullName,
    password: mockUserDocument.password,
    isActive: true,
    isEmailVerified: false,
    lastLoginAt: null as Date | null,
    createdAt: now,
    updatedAt: now,
  };

  const mockUserResponse = toResponse(mockUserDocument);

  const mockToken = {
    accessToken: 'mock-access-token',
    refreshToken: 'mock-refresh-token',
    tokenType: 'Bearer',
    expiresIn: 900,
  };

  const mockUsersService = {
    findUserByEmailWithPassword: jest.fn<
      (email: string) => Promise<typeof mockUserWithPassword | null>
    >(),
    updateLastLoginAt: jest.fn<(userId: string) => Promise<UserDocument | null>>(),
  };

  const mockHashingService = {
    hash: jest.fn<(password: string) => Promise<string>>(),
    compare: jest.fn<(password: string, hash: string) => Promise<boolean>>(),
  };

  const mockTokenService = {
    generateTokenPair: jest.fn<(userId: string) => Promise<typeof mockToken>>(),
  };

  const loginDto = {
    email: mockUserWithPassword.email,
    password: 'WorkHub@123',
  };

  beforeEach(async () => {
    jest.resetAllMocks();

    mockHashingService.hash.mockResolvedValue('dummy-hash');
    mockUsersService.findUserByEmailWithPassword.mockResolvedValue(
      mockUserWithPassword,
    );
    mockHashingService.compare.mockResolvedValue(true);
    mockUsersService.updateLastLoginAt.mockResolvedValue(mockUserDocument);
    mockTokenService.generateTokenPair.mockResolvedValue(mockToken);

    const module = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersService, useValue: mockUsersService },
        { provide: HashingService, useValue: mockHashingService },
        { provide: TokenService, useValue: mockTokenService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    await service.onModuleInit();
  });

  it('should login successfully', async () => {
    const result = await service.login(loginDto);

    expect(result).toEqual({ ...mockToken, user: mockUserResponse });
    expect(mockTokenService.generateTokenPair).toHaveBeenCalledWith(userID);
    expect(
      mockUsersService.findUserByEmailWithPassword,
    ).toHaveBeenCalledWith(loginDto.email);
    expect(mockUsersService.updateLastLoginAt).toHaveBeenCalledWith(userID);
  });

  it('should reject invalid password', async () => {
    mockHashingService.compare.mockResolvedValue(false);

    await expect(service.login(loginDto)).rejects.toThrow(
      UnauthorizedException,
    );
    expect(mockTokenService.generateTokenPair).not.toHaveBeenCalled();
    expect(mockUsersService.updateLastLoginAt).not.toHaveBeenCalled();
  });

  it('should reject unknown email', async () => {
    mockUsersService.findUserByEmailWithPassword.mockResolvedValue(null);

    await expect(service.login(loginDto)).rejects.toThrow(
      UnauthorizedException,
    );
    expect(mockHashingService.compare).toHaveBeenCalledWith(
      loginDto.password,
      'dummy-hash',
    );
    expect(mockTokenService.generateTokenPair).not.toHaveBeenCalled();
  });

  it('should reject inactive user', async () => {
    mockUsersService.findUserByEmailWithPassword.mockResolvedValue({
      ...mockUserWithPassword,
      isActive: false,
    });

    await expect(service.login(loginDto)).rejects.toThrow(
      UnauthorizedException,
    );
    expect(mockTokenService.generateTokenPair).not.toHaveBeenCalled();
  });
});
