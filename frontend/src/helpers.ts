import type { Price } from "./types";

export const normalizeStatus = (s: string) =>
  (s || "").toLowerCase().replace(/\s+/g, "");

export const isActiveStatus = (s: string) => {
  const n = normalizeStatus(s);
  return (
    n === "created" ||
    n === "inprogress" ||
    n === "processing" ||
    n === "pending" ||
    n === "running"
  );
};

export function minMonthly(prices: Price[]): number {
  const nums = prices.map((p) => Number(p.monthly)).filter((n) => Number.isFinite(n));
  return nums.length ? Math.min(...nums) : 0;
}

export function euro(n: number | string) {
  const num = typeof n === "string" ? Number(n) : n;
  return `€${num.toFixed(2)}`;
}

export function variantLabel(v: string) {
  switch (v) {
    case "standard":
      return "Standard";
    case "withVodafoneMobileContract":
      return "Με συμβόλαιο κινητής";
    case "withoutVodafoneMobileContract":
      return "Χωρίς συμβόλαιο κινητής";
    default:
      return v;
  }
}