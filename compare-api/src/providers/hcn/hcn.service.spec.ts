import { Test, TestingModule } from '@nestjs/testing';
import { HcnService } from './hcn.service';

describe('HcnService', () => {
  let service: HcnService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [HcnService],
    }).compile();

    service = module.get<HcnService>(HcnService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
