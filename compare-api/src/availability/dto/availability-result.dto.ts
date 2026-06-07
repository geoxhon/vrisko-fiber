export type AccessTechnology = 'FTTH' | 'FTTC/VDSL' | 'ADSL' | 'Cable' | 'Wireless' | 'Unknown';

export class AvailabilityProduct {
  provider: string;           // 'vodafone'
  technology: AccessTechnology;
  maxDownMbps: number;
  maxUpMbps: number;
  productName?: string;
  sku?: string;
  notes?: string;
}