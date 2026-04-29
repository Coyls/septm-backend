import type { TestingModule } from '@nestjs/testing';
import { Test } from '@nestjs/testing';
import { AppController } from './app.controller';
import { csrf } from 'src/common/security/csrf';

jest.mock('src/common/security/csrf', () => ({
  csrf: { generateCsrfToken: jest.fn().mockReturnValue('test-csrf-token') },
}));

describe('AppController', () => {
  let controller: AppController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
    }).compile();

    controller = module.get<AppController>(AppController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('getCsrf should return a csrfToken', () => {
    const req = {} as never;
    const res = {} as never;
    const result = controller.getCsrf(req, res);
    expect(result).toEqual({ csrfToken: 'test-csrf-token' });
    expect(csrf.generateCsrfToken).toHaveBeenCalledWith(req, res);
  });
});
