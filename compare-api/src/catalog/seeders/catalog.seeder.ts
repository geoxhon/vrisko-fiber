/* eslint-disable no-console */
import 'reflect-metadata';
import * as fs from 'fs';
import * as path from 'path';
import { DataSource, DeepPartial } from 'typeorm';
import { Provider } from '../entities/provider.entity';
import { Plan } from '../entities/plan.entity';
import { PlanPrice } from '../entities/plan-price.entity';
import { ProviderPlanCode } from '../entities/provider-plan-code.entity';

// ---- Self-contained DataSource (no ../../data-source import needed)
const AppDataSource = new DataSource({
  type: 'mysql',
  host: process.env.DB_HOST || 'db',
  port: Number(process.env.DB_PORT || 3306),
  username: process.env.DB_USER || 'compare',
  password: process.env.DB_PASS || 'compare',
  database: process.env.DB_NAME || 'compare',
  entities: [Provider, Plan, PlanPrice, ProviderPlanCode],
  synchronize: true, // dev/seed only
  logging: false,
});

// ---- Types
type PriceVariant = {
  monthly?: number | string | null;
  listPrice?: number | string | null;
  voucherApplied?: boolean;
  [k: string]: unknown;
};

type CatalogPlan = {
  providerCodes?: string[];
  planCode: string;
  displayName: string;
  technology?: string;
  downMbps?: number;
  upMbps?: number;
  tv?: any;
  voice?: any;
  perks?: any;
  fees?: any;
  contractMonths?: number;
  prices?: Record<string, PriceVariant>;
  isStudentOffer?: boolean;
};

type CatalogFile = {
  provider: { key: string; name: string };
  currency?: string;
  bundleType?: string;
  plans: CatalogPlan[];
};

// ---- Utils
function toMoneyStr(v: unknown): string | null {
  if (v == null) return null;
  const n = typeof v === 'string' ? Number(v.replace(',', '.')) : Number(v);
  return Number.isFinite(n) ? n.toFixed(2) : null;
}

// ---- Upserts
async function upsertProvider(ds: DataSource, key: string, name: string) {
  const repo = ds.getRepository(Provider);
  let p = await repo.findOne({ where: { key } });
  if (!p) {
    p = repo.create({ key, name } as DeepPartial<Provider>) as Provider; // force single-entity overload
  } else {
    p.name = name;
  }
  return repo.save(p);
}

async function upsertPlan(ds: DataSource, provider: Provider, cf: CatalogFile, json: CatalogPlan) {
  const repo = ds.getRepository(Plan);
  let plan = await repo.findOne({ where: { providerId: (provider as any).id, planCode: json.planCode } });
  if (!plan) {
    plan = repo.create({ providerId: (provider as any).id, planCode: json.planCode } as DeepPartial<Plan>) as Plan;
  }

  plan.displayName = json.displayName;
  plan.technology = json.technology ?? null;
  plan.downMbps = json.downMbps ?? null;
  plan.upMbps = json.upMbps ?? null;
  plan.bundleType = cf.bundleType ?? null;
  plan.tv = json.tv ?? null;
  plan.voice = json.voice ?? null;
  plan.perks = json.perks ?? null;
  plan.fees = json.fees ?? null;
  plan.contractMonths = json.contractMonths ?? null;
  (plan as any).currency = cf.currency ?? 'EUR'; // keep flexible even if entity differs
  (plan as any).raw = json;
  plan.isStudentOffer = json.isStudentOffer ?? false;

  return repo.save(plan);
}

async function syncProviderCodes(ds: DataSource, plan: Plan, codes: string[] = []) {
  const repo = ds.getRepository(ProviderPlanCode);
  const existing = await repo.find({ where: { planId: (plan as any).id } });
  const have = new Set(existing.map((r) => r.code));

  // add
  for (const code of codes) {
    if (!have.has(code)) {
      const row = repo.create({ planId: (plan as any).id, code } as DeepPartial<ProviderPlanCode>) as ProviderPlanCode;
      await repo.save(row);
    }
  }
  // delete missing
  for (const row of existing) {
    if (!codes.includes(row.code)) await repo.remove(row);
  }
}

async function upsertPlanPrices(ds: DataSource, plan: Plan, prices?: Record<string, PriceVariant>) {
  if (!prices) return;
  const repo = ds.getRepository(PlanPrice);
  const rows = await repo.find({ where: { planId: (plan as any).id } });
  const map = new Map(rows.map((r) => [r.variant, r]));

  for (const [variant, obj] of Object.entries(prices)) {
    let row = map.get(variant);
    if (!row) {
      row = repo.create({ planId: (plan as any).id, variant } as DeepPartial<PlanPrice>) as PlanPrice;
    }

    row.monthly = toMoneyStr(obj.monthly ?? null);
    row.listPrice = toMoneyStr(obj.listPrice ?? null);
    row.voucherApplied = !!obj.voucherApplied;

    await repo.save(row);
    map.delete(variant);
  }

  // remove stale variants
  for (const stale of map.values()) {
    await repo.remove(stale);
  }
}

// ---- Loaders
async function loadCatalogFile(fullPath: string): Promise<CatalogFile | null> {
  try {
    const raw = await fs.promises.readFile(fullPath, 'utf8');
    return JSON.parse(raw);
  } catch (e) {
    console.warn(`[seeder] Skipped ${fullPath}: ${String(e)}`);
    return null;
  }
}

// ---- Main
async function run() {
  await AppDataSource.initialize();
  try {
    const catalogDir = path.resolve(__dirname, '..'); // src/catalog
    const files = (await fs.promises.readdir(catalogDir))
      .filter((f) => f.endsWith('.json'))
      .map((f) => path.join(catalogDir, f));

    if (files.length === 0) {
      console.warn('[seeder] No JSON files found under src/catalog');
      return;
    }

    let countPlans = 0;
    let countPriceVariants = 0;

    for (const file of files) {
      const cat = await loadCatalogFile(file);
      if (!cat) continue;

      const provider = await upsertProvider(AppDataSource, cat.provider.key, cat.provider.name);

      for (const planJson of cat.plans) {
        const plan = await upsertPlan(AppDataSource, provider, cat, planJson);
        await syncProviderCodes(AppDataSource, plan, planJson.providerCodes ?? []);
        await upsertPlanPrices(AppDataSource, plan, planJson.prices);

        countPlans += 1;
        if (planJson.prices) countPriceVariants += Object.keys(planJson.prices).length;
      }
      console.log(`[seeder] ${path.basename(file)} → OK (${cat.plans.length} plans)`);
    }

    console.log(`Catalog seed OK → plans: ${countPlans}, price variants: ${countPriceVariants}`);
  } finally {
    await AppDataSource.destroy();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});