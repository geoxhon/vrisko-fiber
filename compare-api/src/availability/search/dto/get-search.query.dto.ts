import { IsBoolean, IsBooleanString, IsEnum, IsIn, IsOptional, IsString } from 'class-validator';
import { Transform } from 'class-transformer';

export enum TvFilter {
  WITH = 'with',
  WITHOUT = 'without',
  ANY = 'any',
}

export enum SortOrder {
  ASC = 'asc',
  DESC = 'desc',
}

// Accept both `speed=FTTH_100&speed=FTTH_300` and `speed=FTTH_100,FTTH_300`
function csvToArray(val: unknown): string[] | undefined {
  if (val == null) return undefined;
  if (Array.isArray(val)) return val as string[];
  return String(val)
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

export class GetSearchQueryDto {
  @IsOptional()
  @Transform(({ value }) => csvToArray(value))
  speed?: string[] = []; // e.g. ["FTTH_100","FTTH_300"]

  @IsOptional()
  @IsEnum(TvFilter)
  tv?: TvFilter = TvFilter.WITHOUT;

  @IsOptional()
  @IsBooleanString()
  unlimitedMobile?: string; // "true" | "false"

  @IsOptional()
  @IsEnum(SortOrder)
  order?: SortOrder = SortOrder.ASC;

  @IsOptional()
  @IsBoolean()
  isStudent?: boolean = false;

  @IsOptional()
  @IsBoolean()
  hasGigabitVoucher?: boolean = false;
}