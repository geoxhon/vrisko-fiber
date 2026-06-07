import { Test, TestingModule } from '@nestjs/testing';
import { NovaController } from './nova.controller';

describe('NovaController', () => {
  let controller: NovaController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [NovaController],
    }).compile();

    controller = module.get<NovaController>(NovaController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
