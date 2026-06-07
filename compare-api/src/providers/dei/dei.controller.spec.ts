import { Test, TestingModule } from '@nestjs/testing';
import { DeiController } from './dei.controller';

describe('DeiController', () => {
  let controller: DeiController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [DeiController],
    }).compile();

    controller = module.get<DeiController>(DeiController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
