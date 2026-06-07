import { Type } from 'class-transformer';
import { ValidateNested, IsBoolean } from 'class-validator';
import { AddressDto } from '../../dto/address.dto';

export class CreateSearchDto {
  @ValidateNested()
  @Type(() => AddressDto)
  address: AddressDto;

  @IsBoolean()
  isStudent: boolean;

  @IsBoolean()
  hasGigabitVoucher: boolean;
}