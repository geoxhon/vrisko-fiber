import { Test, TestingModule } from '@nestjs/testing';
import { VodafoneController } from './vodafone.controller';

describe('VodafoneController', () => {
  let controller: VodafoneController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [VodafoneController],
    }).compile();

    controller = module.get<VodafoneController>(VodafoneController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
