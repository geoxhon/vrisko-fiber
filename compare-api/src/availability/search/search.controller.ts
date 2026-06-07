import { BadRequestException, Body, Controller, Get, Param, Post, Put, Query, UseGuards } from '@nestjs/common';
import { SearchService } from './search.service';
import { AddressDto } from '../dto/address.dto';
import { Search } from './entities/search.entity';
import { GetSearchQueryDto } from './dto/get-search.query.dto';
import { CreateSearchDto } from './dto/create-search.dto';
import { RateLimitGuard } from 'src/rate-limit/rate-limit.guard';
import { RateLimit, RateLimitOptions } from 'src/rate-limit/rate-limit.decorator';

@Controller('availability/search')
@UseGuards(RateLimitGuard)
export class SearchController {
    constructor(private readonly searchService: SearchService) {}

    @Post()
    @RateLimit(<RateLimitOptions>{ limit: 2, ttl: 60, bucket: 'createSearch' })
    async createSearch(@Body() dto: CreateSearchDto): Promise<Search> {
        return this.searchService.create(dto);
    }

    @Get(':id')
    async getSearch(
        @Param('id') searchId: string
    ): Promise<any> {
        if (!searchId) throw new BadRequestException('searchId cannot be null');
        return this.searchService.getSearchWithPlans(searchId);
    }

    @Put(':id/filters')
    async putFilters(
        @Param('id') searchId: string,
        @Body() filters: GetSearchQueryDto
    ): Promise<any> {
        if (!searchId) throw new BadRequestException('searchId cannot be null');
        return this.searchService.putFilters(searchId, filters);
    }
}
