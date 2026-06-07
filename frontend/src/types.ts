export type Price = {
  variant: string;
  monthly: string;
  listPrice: string | null;
  voucherApplied?: boolean;
};

export type ProviderKey = "cosmote" | "vodafone" | "nova" | "hcn" | "dei";

export type Provider = {
  id: number;
  key: ProviderKey;
  name: string;
};

export type Plan = {
  id: string;
  planCode: string;
  displayName: string;
  technology: "FTTH" | "VDSL" | "ADSL" | string;
  downMbps: number;
  upMbps: number;
  bundleType: "Internet" | "Internet+TV";
  tv?: {
    includesTV?: boolean;
    package?: string;
    channels?: number | { hd?: number; total?: number };
    platforms?: string[];
  };
  voice?: {
    mobileUnlimited?: boolean;
    landlineUnlimited?: boolean;
    mobileMinutes?: number;
    internationalCountries?: number;
    internationalLandlineMinutes?: number;
  };
  perks?: {
    router?: string;
    secureNetFamily?: boolean;
    tvBonus: string;
  };
  fees?: {
    activationFee?: number;
    activationFeeNote?: string;
  };
  contractMonths?: number | null;
  currency: string;
  provider: Provider;
  prices: Price[];
  displayPrice: number;
  isStudentOffer: boolean;
};

export type Filters = {
  tv: "with" | "without" | "any";
  speed: Array<
    | "ADSL"
    | "VDSL_50"
    | "VDSL_100"
    | "VDSL_200"
    | "FTTH_100"
    | "FTTH_200"
    | "FTTH_300"
    | "FTTH_500"
    | "FTTH_1000"
    | "FTTH_3000"
  >;
  unlimitedMobile: "false" | "true";
  order: "asc" | "desc";
  isStudent: boolean;
  hasGigabitVoucher: boolean;
};

export type SearchResponse = {
  id: string;
  status: string;
  address: {
    provinceId: string;
    cityId: string;
    postcode: string;
    street: string;
    streetNumber: string;
  };
  availableSpeeds?: string[];
  created_at: string;
  plans: Plan[];
  filters: Filters;
};