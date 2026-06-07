import { Module } from '@nestjs/common';
import { HcnService } from './hcn.service';
import { HcnController } from './hcn.controller';
import { HttpModule } from '@nestjs/axios';

@Module({
  imports: [HttpModule],
  providers: [HcnService],
  controllers: [HcnController],
  exports: [HcnService]
})
export class HcnModule {}
