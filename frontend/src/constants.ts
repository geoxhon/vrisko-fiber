export const providerLogo: Record<"cosmote" | "vodafone" | "nova" | "hcn"| "dei", string> = {
  cosmote: "/logos/cosmote.png",
  vodafone: "/logos/vodafone.png",
  nova: "/logos/nova.svg",
  hcn: "/logos/hcn.png",
  dei: "/logos/dei.svg"
};
import type { ProviderKey } from "./types";

export const BASE = import.meta.env.VITE_API_URL ?? "http://localhost:3000/api";

export const providerOrder: ProviderKey[] = ["cosmote", "vodafone", "nova", "hcn", "dei"];

export const providerColor: Record<
  ProviderKey,
  "primary" | "danger" | "warning" | "secondary" | "success"
> = {
  cosmote: "primary",
  vodafone: "danger",
  nova: "warning",
  hcn: "secondary", // new
  dei: "success"
};

export const providerName: Record<
  ProviderKey,
  "Cosmote" | "Vodafone" | "Nova" | "HCN" | "ΔΕΗ"
> = {
  cosmote: "Cosmote",
  vodafone: "Vodafone",
  nova: "Nova",
  hcn: "HCN", // new
  dei: "ΔΕΗ"
};

export const providerWebsites: Record<
  ProviderKey,
  string
> = {
  cosmote: "https://cosmote.gr",
  vodafone: "https://vodafone.gr",
  nova: "https://nova.gr",
  hcn: "https://hcn.gr", // new
  dei: "https://deifiberinterest.dei.gr/"
};

const providers = [
  { key: "cosmote", label: "Cosmote", to: "/providers/cosmote" },
  { key: "vodafone", label: "Vodafone", to: "/providers/vodafone" },
  { key: "nova",     label: "Nova",     to: "/providers/nova" },
  { key: "hcn",      label: "HCN",      to: "/providers/hcn" },
  { key: "dei",      label: "ΔΕΗ Fiber", to: "/providers/dei" },
];