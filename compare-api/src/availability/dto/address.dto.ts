import { IsBoolean, IsOptional, IsString } from 'class-validator';

export class AddressDto {
  /** Province/State id (Vodafone "stateOrProvince" externalIdentifier). */
  @IsString() provinceId: string;

  /** Municipality/City id (Vodafone "city" externalIdentifier). */
  @IsString() cityId: string;

  /** Postcode/Zip (plain string). */
  @IsString() postcode: string;

  /** Street name (exact match from provider list). */
  @IsString() street: string;

  /** Optional street number, building, entrance, etc. */
  @IsOptional() @IsString() streetNumber?: string;

  /** Free-form extras if a provider needs them. */
  @IsOptional() @IsString() area?: string;
}