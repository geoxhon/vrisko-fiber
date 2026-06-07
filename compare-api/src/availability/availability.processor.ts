import { Processor, Process } from '@nestjs/bull';
import { Job } from 'bull';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Search, SearchStatus, SpeedCode } from '../availability/search/entities/search.entity';
import { AvailabilityService } from './availability.service';
import { VodafoneService } from 'src/providers/vodafone/vodafone.service';
import { HcnService } from 'src/providers/hcn/hcn.service';
import { DeiService } from 'src/providers/dei/dei.service';

type AvailabilityJobData = { searchId: string };

@Processor('availability')
export class AvailabilityProcessor {
  constructor(
    @InjectRepository(Search) private readonly searchRepo: Repository<Search>,
    private readonly availability: AvailabilityService,
    private readonly vfService: VodafoneService,
    private readonly hcnService: HcnService,
    private readonly deiService: DeiService
  ) {}

  @Process()
  async handle(job: Job<AvailabilityJobData>) {

    const search = await this.searchRepo.findOne({ where: { id: job.data.searchId } });
    if (!search) return;

    // mark in progress
    search.status = SearchStatus.IN_PROGRESS;
    await this.searchRepo.save(search);

    try {
      let speeds = await this.vfService.getAvailablePrograms(search.address);

      if(speeds.includes("FTTH_100")) {
        // if fiber is available dont show vdsl 100 and 200 plans
        speeds = speeds.filter((s) => s !== 'VDSL_100' && s !== 'VDSL_200');
        search.isMainNetFTTH = true;
        search.isHCNAvailable = await this.hcnService.checkAvailability(search.address.postcode);
      }
      search.isDEIAvailable = await this.deiService.checkAvailability(search.address.postcode, search.address.street, search.address.streetNumber);
      search.availableSpeeds = speeds as SpeedCode[];
      search.status = SearchStatus.COMPLETED;
      await this.searchRepo.save(search);
    } catch (err) {
      // optional: keep it simple—revert to Created so it can be retried
      search.status = SearchStatus.CREATED;
      await this.searchRepo.save(search);
      throw err; // let Bull handle retries
    }
  }
}