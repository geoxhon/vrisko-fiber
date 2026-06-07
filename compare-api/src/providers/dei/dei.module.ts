import { Module } from '@nestjs/common';
import { DeiController } from './dei.controller';
import { DeiService } from './dei.service';
import { HttpModule } from '@nestjs/axios';

@Module({
  imports: [HttpModule],
  controllers: [DeiController],
  providers: [DeiService],
  exports: [DeiService]
  
})
export class DeiModule {}
