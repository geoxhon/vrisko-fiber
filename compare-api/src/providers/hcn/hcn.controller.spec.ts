import { Test, TestingModule } from '@nestjs/testing';
import { HcnController } from './hcn.controller';

describe('HcnController', () => {
  let controller: HcnController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [HcnController],
    }).compile();

    controller = module.get<HcnController>(HcnController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
