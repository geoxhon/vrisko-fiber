import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { AddressDto } from './dto/address.dto';
import { AvailabilityService } from './availability.service';
import { VodafoneService } from '../providers/vodafone/vodafone.service';

@Controller('availability')
export class AvailabilityController {
  constructor(
    private readonly availability: AvailabilityService,
    private readonly vodafone: VodafoneService,
  ) {}

  // Main endpoint: returns normalized speeds from all (or selected) providers
  @Post()
  async getAvailability(
    @Body() address: AddressDto,
    @Query('providers') providers?: string, // e.g. 'vodafone'
  ) {
    const providerKeys = providers?.split(',').map(s => s.trim()).filter(Boolean);
    return this.availability.aggregateAvailability(address, providerKeys);
  }

  // Helper endpoints to drive your UI (Vodafone discovery)
  @Get('vodafone/provinces')
  getProvinces() {
    return this.vodafone.getProvinces();
  }

  @Get('vodafone/municipalities')
  getMunicipalities(@Query('provinceId') provinceId: string) {
    return this.vodafone.getMunicipalities(provinceId);
  }

  @Get('vodafone/zipcodes')
  getZipcodes(@Query('provinceId') provinceId: string, @Query('cityId') cityId: string) {
    return this.vodafone.getZipcodes(provinceId, cityId);
  }

  @Get('vodafone/streets')
  getStreets(
    @Query('provinceId') provinceId: string,
    @Query('cityId') cityId: string,
    @Query('postcode') postcode: string,
  ) {
    return this.vodafone.getStreets(provinceId, cityId, postcode);
  }

    @Get('vodafone/street-numbers')
    getVodafoneStreetNumbers(
    @Query('provinceId') provinceId: string,
    @Query('cityId') cityId: string,
    @Query('postcode') postcode: string,
    @Query('streetName') streetName: string,
    ) {
        return this.vodafone.getStreetNumbers(provinceId, cityId, postcode, streetName);
    }
}