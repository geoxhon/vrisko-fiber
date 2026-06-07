import { AddressDto } from './dto/address.dto';
import { AvailabilityProduct } from './dto/availability-result.dto';

export interface ProviderAdapter {
  /** unique provider key, e.g., 'vodafone' */
  key: string;

  // Address discovery helpers (optional but useful for your UI)
  getProvinces(): Promise<Array<{ value: string; label: string }>>;
  getMunicipalities(provinceId: string): Promise<Array<{ value: string; label: string }>>;
  getZipcodes(provinceId: string, cityId: string): Promise<Array<{ value: string; label: string }>>;
  getStreets(provinceId: string, cityId: string, postcode: string): Promise<Array<{ value: string; label: string }>>;

  // The important bit: Service qualification / speeds for a **full address**
  qualifyAddress(address: AddressDto): Promise<AvailabilityProduct[]>;
}