import { Test, TestingModule } from '@nestjs/testing';
import { DeiService } from './dei.service';

describe('DeiService', () => {
  let service: DeiService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [DeiService],
    }).compile();

    service = module.get<DeiService>(DeiService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
