import type { TestingModule } from '@nestjs/testing';
import { Test } from '@nestjs/testing';
import { UserRepository } from './user.repository';
import { UserService } from './user.service';

const mockUser = (overrides = {}) => ({
  id: 'user-123',
  name: 'Alice',
  image: null,
  email: 'alice@example.com',
  emailVerified: null,
  emailVerificationToken: null,
  emailVerificationTokenExpiresAt: null,
  passwordHash: null,
  createdAt: new Date(),
  updatedAt: new Date(),
  ...overrides,
});

describe('UserService', () => {
  let service: UserService;
  let userRepository: jest.Mocked<
    Pick<UserRepository, 'updateName' | 'deleteById' | 'findById'>
  >;

  beforeEach(async () => {
    userRepository = {
      updateName: jest.fn().mockResolvedValue(undefined),
      deleteById: jest.fn().mockResolvedValue(undefined),
      findById: jest.fn().mockResolvedValue(mockUser()),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserService,
        { provide: UserRepository, useValue: userRepository },
      ],
    }).compile();

    service = module.get<UserService>(UserService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('updateName', () => {
    it('trims the name before sending it to the repository', async () => {
      await service.updateName('user-123', '  Alice  ');

      expect(userRepository.updateName).toHaveBeenCalledWith(
        'user-123',
        'Alice',
      );
    });

    it('forwards the name unchanged when already trimmed', async () => {
      await service.updateName('user-123', 'Alice');

      expect(userRepository.updateName).toHaveBeenCalledWith(
        'user-123',
        'Alice',
      );
    });
  });

  describe('deleteAccount', () => {
    it("calls deleteById with the userId and the user's email", async () => {
      await service.deleteAccount('user-123');

      expect(userRepository.findById).toHaveBeenCalledWith('user-123');
      expect(userRepository.deleteById).toHaveBeenCalledWith(
        'user-123',
        'alice@example.com',
      );
    });

    it('does nothing if the user does not exist', async () => {
      userRepository.findById.mockResolvedValue(null);

      await service.deleteAccount('user-123');

      expect(userRepository.deleteById).not.toHaveBeenCalled();
    });
  });
});
