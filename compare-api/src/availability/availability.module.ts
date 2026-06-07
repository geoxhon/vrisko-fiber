import { Module } from '@nestjs/common';
import { AvailabilityController } from './availability.controller';
import { AvailabilityService } from './availability.service';
import { VodafoneModule } from '../providers/vodafone/vodafone.module';
import { SearchModule } from './search/search.module';
import { BullModule } from '@nestjs/bull';
import { AvailabilityProcessor } from './availability.processor';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Search } from './search/entities/search.entity';
import { HcnModule } from 'src/providers/hcn/hcn.module';
import { DeiModule } from 'src/providers/dei/dei.module';

@Module({
  imports: [
    BullModule.registerQueue({ name: 'availability' }),
    VodafoneModule,
    HcnModule,
    TypeOrmModule.forFeature([Search]),
    DeiModule
    ],
  controllers: [AvailabilityController],
  providers: [AvailabilityService, AvailabilityProcessor],
})
export class AvailabilityModule {}