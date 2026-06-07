import { HttpService } from '@nestjs/axios';
import { Inject, Injectable } from '@nestjs/common';
import { firstValueFrom } from 'rxjs';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';
import { VODAFONE_BASE, VODAFONE_ELIGIBILITY_URL, VODAFONE_PROVIDER_DATA, VODAFONE_PROVINCES } from './vodafone.constants';
import { ProviderAdapter } from '../../availability/provider-adapter.interface';
import { AddressDto } from '../../availability/dto/address.dto';
import { AvailabilityProduct } from '../../availability/dto/availability-result.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Plan } from 'src/catalog/entities/plan.entity';
import { Repository } from 'typeorm';

type Opt = { value: string; label: string };

@Injectable()
export class VodafoneService implements ProviderAdapter {
    key = 'vodafone';

    constructor(
        private readonly http: HttpService,
        @Inject(CACHE_MANAGER) private readonly cache: Cache,
    ) {}
    // ---------- Address discovery ----------

    async getProvinces(): Promise<Opt[]> {
        return VODAFONE_PROVINCES;
    }

    async getMunicipalities(provinceId: string): Promise<Opt[]> {
        const cacheKey = `vf:municipalities:${provinceId}`;
        const cached = await this.cache.get<Opt[]>(cacheKey);
        if (cached) return cached;

        const url = `${VODAFONE_BASE}?fields=city,externalIdentifier[%3F(externalIdentifierType%3D%3D%22city%22)].id&externalIdentifier[%3F(externalIdentifierType%3D%3D%22stateOrProvince%22)].id=${encodeURIComponent(
        provinceId,
        )}`;

        const { data } = await firstValueFrom(this.http.get(url, { headers: this.headers() }));
        await this.cache.set(cacheKey, data, 60 * 60 * 60 * 24); // 1 day
        return data;
    }

    async getZipcodes(provinceId: string, cityId: string): Promise<Opt[]> {
        const cacheKey = `vf:zipcodes:${provinceId}:${cityId}`;
        const cached = await this.cache.get<Opt[]>(cacheKey);
        if (cached) return cached;

        const url = `${VODAFONE_BASE}?fields=postcode&externalIdentifier[%3F(externalIdentifierType%3D%3D%22stateOrProvince%22)].id=${encodeURIComponent(
        provinceId,
        )}&externalIdentifier[%3F(externalIdentifierType%3D%3D%22city%22)].id=${encodeURIComponent(cityId)}`;

        const { data } = await firstValueFrom(this.http.get(url, { headers: this.headers() }));
        await this.cache.set(cacheKey, data, 60 * 60 * 24);
        return data;
    }

    async getStreets(provinceId: string, cityId: string, postcode: string): Promise<Opt[]> {
        const cacheKey = `vf:streets:${provinceId}:${cityId}:${postcode}`;
        const cached = await this.cache.get<Opt[]>(cacheKey);
        if (cached) return cached;

        const url = `${VODAFONE_BASE}?fields=streetName&externalIdentifier[%3F(externalIdentifierType%3D%3D%22stateOrProvince%22)].id=${encodeURIComponent(
        provinceId,
        )}&externalIdentifier[%3F(externalIdentifierType%3D%3D%22city%22)].id=${encodeURIComponent(
        cityId,
        )}&postcode=${encodeURIComponent(postcode)}`;

        const { data } = await firstValueFrom(this.http.get(url, { headers: this.headers() }));
        await this.cache.set(cacheKey, data, 60 * 60 * 24);
        return data;
    }

    async getStreetNumbers(
    provinceId: string,
    cityId: string,
    postcode: string,
    streetName: string,
    ) {
    const key = `vf:streetNums:${provinceId}:${cityId}:${postcode}:${streetName.trim()}`;
    const cached = await this.cache.get<Opt[]>(key);
    if (cached) return cached;

    const url =
        `${VODAFONE_BASE}` +
        `?fields=streetNr,streetNrSuffix` +
        `&externalIdentifier[%3F(externalIdentifierType%3D%3D%22stateOrProvince%22)].id=${encodeURIComponent(provinceId)}` +
        `&externalIdentifier[%3F(externalIdentifierType%3D%3D%22city%22)].id=${encodeURIComponent(cityId)}` +
        `&postcode=${encodeURIComponent(postcode)}` +
        `&streetName=${encodeURIComponent(streetName)}`;

    const { data } = await firstValueFrom(this.http.get(url, { headers: this.headers() }));

    // Normalize in case API returns raw fields instead of value/label
    const normalized: Opt[] = Array.isArray(data)
        ? data.map((d: any) => {
            if (d?.value && d?.label) return d; // already in the right shape
            const num = `${d?.streetNr ?? ''}${d?.streetNrSuffix ?? ''}`;
            return { value: num, label: num };
        })
        : [];

    await this.cache.set(key, normalized, 60 * 60 * 24);
    return normalized;
    }

    async getAvailablePrograms(address: AddressDto): Promise<string[]> {
        const toOpt = (v?: string, l?: string) => (v ? { value: v, label: l ?? v } : undefined);

        const payload: any = {
            customerType: 'Retail',
            requestBody: {
                address: {
                    stateOrProvince: toOpt(address.provinceId),
                    city: toOpt(address.cityId),
                    postcode: toOpt(address.postcode),
                    streetName: toOpt(address.street),
                    ...(address.streetNumber
                    ? { streetNrSuffix: toOpt(address.streetNumber) }
                    : {}),
                },
                buildingDetails: {floor: {label: "1ος όροφος", value: "O01"}},
            },
            searchCriteria: 'byAddress',
            providerData: VODAFONE_PROVIDER_DATA
        };

        const { data } = await firstValueFrom(
            this.http.post(VODAFONE_ELIGIBILITY_URL, payload, {
            headers: { ...this.headers(), 'content-type': 'application/json' },
            }),
        );

        return Array.isArray(data?.availablePrograms) ? data.availablePrograms : [];
    }

  // ---------- Service qualification (speeds) ----------

  /**
   * TODO: Plug Vodafone's actual availability/speed endpoint here.
   * When you share it, map its response to AvailabilityProduct[].
   */
  async qualifyAddress(address: AddressDto): Promise<AvailabilityProduct[]> {
    // Placeholder until you provide the qualification API.
    // Return an empty list to indicate “no known data yet” from VF.
    return [];
  }

  // ---------- Internal ----------

  private headers() {
    // No cookies. Keep headers minimal. 'referer' isn't required server-side.
    return {
      accept: 'application/json, text/plain, */*',
      'accept-language': 'el',
      'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/138.0.0.0 Safari/537.36',
    };
  }
}