import type { TestingModule } from '@nestjs/testing';
import { Test } from '@nestjs/testing';
import type { Response } from 'express';
import { SESSION_ID_COOKIE } from 'src/common/middleware/session-id/session-id.middleware';
import { CSRF_COOKIE_NAME } from 'src/common/security/csrf';
import type { RequestWithUser } from 'src/common/types/express';
import { AUTH_COOKIES } from 'src/config/constants/auth.const';
import type { UpdateNameDto } from './dto/update-name.dto';
import { UserController } from './user.controller';
import { UserService } from './user.service';

const mockReq = (userId: string): RequestWithUser =>
  ({ user: { userId } }) as RequestWithUser;

const mockRes = (): jest.Mocked<Pick<Response, 'clearCookie'>> => ({
  clearCookie: jest.fn(),
});

describe('UserController', () => {
  let controller: UserController;
  let userService: jest.Mocked<
    Pick<UserService, 'updateName' | 'deleteAccount'>
  >;

  beforeEach(async () => {
    userService = {
      updateName: jest.fn().mockResolvedValue(undefined),
      deleteAccount: jest.fn().mockResolvedValue(undefined),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [UserController],
      providers: [{ provide: UserService, useValue: userService }],
    }).compile();

    controller = module.get<UserController>(UserController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('updateName', () => {
    it('calls userService.updateName with the userId and name', async () => {
      const req = mockReq('user-123');
      const body: UpdateNameDto = { name: 'Alice' };

      const result = await controller.updateName(req, body);

      expect(userService.updateName).toHaveBeenCalledWith('user-123', 'Alice');
      expect(result).toEqual({ success: true });
    });
  });

  describe('deleteAccount', () => {
    it('calls userService.deleteAccount with the userId', async () => {
      const req = mockReq('user-123');
      const res = mockRes();

      await controller.deleteAccount(req, res as unknown as Response);

      expect(userService.deleteAccount).toHaveBeenCalledWith('user-123');
    });

    it('clears the access and refresh cookies', async () => {
      const req = mockReq('user-123');
      const res = mockRes();

      await controller.deleteAccount(req, res as unknown as Response);

      expect(res.clearCookie).toHaveBeenCalledWith(AUTH_COOKIES.access.name, {
        path: AUTH_COOKIES.access.path,
      });
      expect(res.clearCookie).toHaveBeenCalledWith(AUTH_COOKIES.refresh.name, {
        path: AUTH_COOKIES.refresh.path,
      });
    });

    it('clears the session and CSRF cookies', async () => {
      const req = mockReq('user-123');
      const res = mockRes();

      await controller.deleteAccount(req, res as unknown as Response);

      expect(res.clearCookie).toHaveBeenCalledWith(SESSION_ID_COOKIE, {
        path: '/',
      });
      expect(res.clearCookie).toHaveBeenCalledWith(CSRF_COOKIE_NAME, {
        path: '/',
      });
    });
  });
});
