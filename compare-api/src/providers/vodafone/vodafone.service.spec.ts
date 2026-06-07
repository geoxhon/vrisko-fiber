import { Test, TestingModule } from '@nestjs/testing';
import { VodafoneService } from './vodafone.service';

describe('VodafoneService', () => {
  let service: VodafoneService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [VodafoneService],
    }).compile();

    service = module.get<VodafoneService>(VodafoneService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
