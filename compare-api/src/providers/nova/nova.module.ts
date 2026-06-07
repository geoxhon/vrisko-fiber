import { Module } from '@nestjs/common';
import { NovaController } from './nova.controller';
import { NovaService } from './nova.service';

@Module({
  controllers: [NovaController],
  providers: [NovaService]
})
export class NovaModule {}
