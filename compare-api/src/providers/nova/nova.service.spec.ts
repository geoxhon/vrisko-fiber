import { Test, TestingModule } from '@nestjs/testing';
import { NovaService } from './nova.service';

describe('NovaService', () => {
  let service: NovaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [NovaService],
    }).compile();

    service = module.get<NovaService>(NovaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
