/* ===========================
 * Helpers (schema-agnostic)
 * ===========================
 */

// Parse "50", "50,00", "50€", 50, null -> number | null
export function toNum(v: unknown): number | null {
  if (v == null) return null;
  if (typeof v === 'number') return Number.isFinite(v) ? v : null;
  const s = String(v).replace(/[€\s]/g, '').replace(',', '.');
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

export function providerKey(plan: any): string {
  return String(plan?.provider?.key ?? '').toLowerCase();
}

export function isVodafone(plan: any): boolean {
  // tolerate variations like "vodafone_gr"
  return providerKey(plan).includes('vodafone');
}

export type PriceRow = { variant?: any; monthly?: any; listPrice?: any };

/** Normalize a variant (enum or string) to a comparison token */
export function normVariant(v: any): string {
  // If it's an enum, TypeORM gives you the raw value (string/number). Convert to string and normalize.
  return String(v ?? '')
    .toLowerCase()
    .replace(/[_\-\s]/g, '');
}

/** Find the first price row whose normalized variant matches any candidate tokens */
export function findPriceRow(prices: PriceRow[], candidates: string[]): PriceRow | undefined {
  if (!Array.isArray(prices) || prices.length === 0) return undefined;
  const want = new Set(candidates.map(normVariant));
  for (const row of prices) {
    if (want.has(normVariant(row.variant))) return row;
  }
  return undefined;
}

/**
 * Sort price key (provider-aware):
 * - Vodafone: prefer WITHOUT_VODAFONE_MOBILE_CONTRACT (listPrice -> monthly)
 * - Others  : prefer STANDARD (listPrice -> monthly)
 * - Fallback: withGigabitVoucher (listPrice -> monthly)
 * - Final   : min numeric across all rows/fields
 */
export function sortPrice(plan: any, hasGigabitVoucher: boolean): number | null {
  const prices: PriceRow[] = Array.isArray(plan?.prices) ? plan.prices : [];

  const vodafoneFirst = [
    // different enum/string shapes we may see
    'withoutVodafoneMobileContract',
    'without_vodafone_mobile_contract',
    'withoutmobilecontract',
    'no_mobile_contract',
    'nomobilecontract',
  ];

  const standardNames = ['standard', 'base', 'list', 'default'];
  const voucherNames = ['withGigabitVoucher', 'gigabit_voucher', 'voucher'];

  // choose preference order for the current provider
  const preference: string[][] = isVodafone(plan)
    ? [vodafoneFirst, standardNames, voucherNames]
    : [standardNames, voucherNames];

  for (const variants of preference) {
    const row = findPriceRow(prices, variants);
    if (row) {
      const lp = toNum(row.listPrice);
      if (lp != null && hasGigabitVoucher) return lp;
      const m = toNum(row.monthly);
      if (m != null) return m;
    }
  }

  // absolute fallback: pick the minimum numeric we can find
  let min: number | null = null;
  for (const p of prices) {
    const m = toNum(p?.monthly);
    const l = toNum(p?.listPrice);
    if (m != null) min = min == null ? m : Math.min(min, m);
    if (l != null) min = min == null ? l : Math.min(min, l);
  }
  return min;
}