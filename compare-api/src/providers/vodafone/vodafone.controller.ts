import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { VodafoneService } from './vodafone.service';

@Controller('providers/vodafone')
export class VodafoneController {
    constructor(private readonly vf: VodafoneService) {}
    
    @Get('provinces')
    getProvinces() {
        return this.vf.getProvinces();
    }

    @Get('municipalities')
    getMunicipalities(@Query('provinceId') provinceId: string) {
        return this.vf.getMunicipalities(provinceId);
    }

    @Get('zipcodes')
    getZipcodes(@Query('provinceId') provinceId: string, @Query('cityId') cityId: string) {
        return this.vf.getZipcodes(provinceId, cityId);
    }

    @Get('streets')
    getStreets(
        @Query('provinceId') provinceId: string,
        @Query('cityId') cityId: string,
        @Query('postcode') postcode: string,
    ) {
        return this.vf.getStreets(provinceId, cityId, postcode);
    }

    @Get('street-numbers')
    getStreetNumbers(
    @Query('provinceId') provinceId: string,
    @Query('cityId') cityId: string,
    @Query('postcode') postcode: string,
    @Query('streetName') streetName: string,
    ) {
        return this.vf.getStreetNumbers(provinceId, cityId, postcode, streetName);
    }
    
    @Post('available-programs')
    async availablePrograms(@Body() body: {
        provinceId: string;
        cityId: string;
        postcode: string;
        street?: string;
        streetName?: string;      // allow either key
        streetNumber?: string;    // optional
        streetNrSuffix?: string;  // allow either key
        floorCode?: string;       // optional (e.g., "O01")
    }) {
        const street = body.street ?? body.streetName;
        const streetNumber = body.streetNumber ?? body.streetNrSuffix;

        if (!street) {
            return []; // or throw BadRequestException if you prefer strict input
        }

        return this.vf.getAvailablePrograms({
            provinceId: body.provinceId,
            cityId: body.cityId,
            postcode: body.postcode,
            street,
            streetNumber,
        });
    }
}