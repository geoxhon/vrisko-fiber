import {useEffect, useMemo, useState} from "react";
import {Link as RouterLink} from "react-router-dom";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  CardFooter,
  Chip,
  Divider,
  Skeleton,
  Select,
  SelectItem,
  Tooltip,
  Tabs,
  Tab,
} from "@heroui/react";

// If you already have these in your project, adjust import paths accordingly
// Types, helpers and shared plan card
import type { Plan } from "../../types"; // ensure Plan matches your API
import {PlanCard} from "../../components/PlanCard"; // your existing plan UI
import { providerLogo } from "../../constants";

const BASE = import.meta.env.VITE_API_URL ?? "http://localhost:3000/api";

/* ------------------------------ utilities ------------------------------ */
const providerKey = "hcn" as const;
const providerName = "HCN";
const providerUrl = `https://vriskofiber.gr/providers/${providerKey}`; // canonical target

function minMonthly(plan: Plan): number {
  const nums = plan.prices
    .map((p) => Number(p.monthly))
    .filter((n) => Number.isFinite(n));
  return nums.length ? Math.min(...nums) : 0;
}

function useCanonical(href: string) {
  useEffect(() => {
    let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = document.createElement("link");
      link.setAttribute("rel", "canonical");
      document.head.appendChild(link);
    }
    link.setAttribute("href", href);
    return () => {
      // keep canonical; no cleanup on unmount
    };
  }, [href]);
}

function JsonLd({data}:{data:any}) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{__html: JSON.stringify(data)}}
    />
  );
}

/* ------------------------------ main page ------------------------------ */
export default function ProviderHCNPage() {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters (client-side for this provider page)
  const [tv, setTv] = useState<"without" | "with" | "any">("without");
  const [speeds, setSpeeds] = useState<string[]>([]); // selected speed labels
  const [sort, setSort] = useState<"price" | "pricePerMbps">("price");
  const [order, setOrder] = useState<"asc" | "desc">("asc");

  // SEO basics
  useEffect(() => {
    document.title = `HCN Internet: FTTH (2025) | vriskofiber.gr`;
    const metaDesc = document.querySelector<HTMLMetaElement>('meta[name="description"]')
      ?? (() => { const m = document.createElement('meta'); m.name = 'description'; document.head.appendChild(m); return m; })();
    metaDesc.content = "Σύγκρινε προγράμματα Internet HCN (FTTH & VDSL). Τιμές ανά ταχύτητα, παροχές, TV, κόστος εγκατάστασης. Έλεγχος διαθεσιμότητας στη διεύθυνσή σου.";
  }, []);

  useCanonical(providerUrl);

  useEffect(() => {
    const fetchPlans = async () => {
      setLoading(true);
      try {
        const r = await fetch(`${BASE}/providers/${providerKey}/plans`, { cache: "no-store" });
        if (!r.ok) throw new Error(`${r.status} ${r.statusText}`);
        const json = await r.json();
        setPlans(json ?? []);
        setError(null);
      } catch (e: any) {
        setError(e?.message ?? "Αποτυχία φόρτωσης πλάνων");
      } finally {
        setLoading(false);
      }
    };
    fetchPlans();
  }, []);

  // Collect unique speed labels from data (ADSL, VDSL 50/100/200, FTTH 100/300/500/1000…)
  const speedOptions = useMemo(() => {
    const set = new Set<string>();
    plans.forEach((p) => {
      const tech = (p.technology || "").toUpperCase();
      // try to build a human label
      if (/FTTH/i.test(tech)) set.add(`FTTH ${p.downMbps}`);
      else if (/VDSL/i.test(tech)) set.add(`VDSL ${p.downMbps}`);
      else if (/ADSL/i.test(tech)) set.add(`ADSL ${p.downMbps}`);
      else set.add(`${tech} ${p.downMbps}`);
    });
    // sort by numeric speed then alphabetically
    return Array.from(set).sort((a,b) => {
      const na = parseInt(a.replace(/\D+/g, "")) || 0;
      const nb = parseInt(b.replace(/\D+/g, "")) || 0;
      return na - nb || a.localeCompare(b);
    });
  }, [plans]);

  const lastUpdated = useMemo(() => {
    const ts = plans.map(p => new Date((p as any).updatedAt ?? (p as any).createdAt ?? Date.now()).getTime());
    return ts.length ? new Date(Math.max(...ts)) : null;
  }, [plans]);

  const filteredPlans = useMemo(() => {
    let list = [...plans];

    // TV filter
    if (tv !== "any") {
      const wantTV = tv === "with";
      list = list.filter((p) => {
        const includes = Boolean(p.tv?.includesTV || p.bundleType === "Internet+TV");
        return wantTV ? includes : !includes;
      });
    }

    // Speed filter (if any selected)
    if (speeds.length) {
      const wanted = new Set(speeds);
      list = list.filter((p) => {
        const tech = (p.technology || "").toUpperCase();
        const label = /FTTH/i.test(tech)
          ? `FTTH ${p.downMbps}`
          : /VDSL/i.test(tech)
            ? `VDSL ${p.downMbps}`
            : /ADSL/i.test(tech)
              ? `ADSL ${p.downMbps}`
              : `${tech} ${p.downMbps}`;
        return wanted.has(label);
      });
    }

    // Sort
    list.sort((a, b) => {
      const minA = minMonthly(a);
      const minB = minMonthly(b);
      if (sort === "price") {
        return (order === "asc" ? 1 : -1) * (minA - minB);
      } else {
        // € / Mbps (down)
        const pA = minA && a.downMbps ? minA / a.downMbps : Infinity;
        const pB = minB && b.downMbps ? minB / b.downMbps : Infinity;
        return (order === "asc" ? 1 : -1) * (pA - pB);
      }
    });

    return list;
  }, [plans, tv, speeds, sort, order]);

  /* ----------------------- JSON-LD (Breadcrumbs + Offers) ---------------------- */
  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {"@type":"ListItem","position":1,"name":"Αρχική","item":"https://vriskofiber.gr"},
      {"@type":"ListItem","position":2,"name":"Πάροχοι","item":"https://vriskofiber.gr/providers"},
      {"@type":"ListItem","position":3,"name":"HCN","item": providerUrl}
    ]
  };

  const offersLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "HCN Internet Προγράμματα",
    itemListElement: filteredPlans.slice(0, 20).map((p, idx) => ({
      "@type":"ListItem",
      position: idx + 1,
      item: {
        "@type":"Offer",
        name: p.displayName,
        priceCurrency: "EUR",
        price: String(minMonthly(p) || ""),
        category: "subscription",
        url: `${providerUrl}#${p.id}`,
        availability: "https://schema.org/InStock"
      }
    }))
  };

  /* --------------------------------- UI --------------------------------- */
  return (
    <div className="mx-auto max-w-6xl px-6 py-8">
      {/* JSON-LD for SEO */}
      <JsonLd data={breadcrumbLd} />
      <JsonLd data={offersLd} />

      {/* HERO */}
      <section className="relative rounded-3xl border border-default-200 bg-gray-600 p-6 md:p-8">
        <span className="absolute right-4 top-4 rounded-full bg-warning-100 px-3 py-1 text-xs font-semibold text-warning-700">
            Πακέτα Last Mile μόνο
        </span>
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div className="space-y-2">
            <img
                src={providerLogo[providerKey]}
                className="h-8 w-8 shrink-0 rounded-md object-contain"
                loading="lazy"
            />
            <h1 className="text-2xl font-extrabold tracking-tight md:text-3xl text-white">
              HCN Internet – FTTH Προγράμματα Last Mile
            </h1>
            <p className="max-w-xl text-white">
                Η HCN λειτουργεί ιδιόκτητο δίκτυο οπτικών ινών (FTTH) με πραγματικές, 
                συμμετρικές ταχύτητες — όχι «έως». Ξεκίνησε το 2012 από τη Θεσσαλονίκη 
                και σήμερα καλύπτει περιοχές σε Θεσσαλονίκη, Κιλκίς, Κατερίνη και Βέροια.    
            </p>
            {lastUpdated && (
              <div className="text-tiny text-white">
                Τελευταία ενημέρωση: {lastUpdated.toLocaleDateString("el-GR")}
              </div>
            )}
          </div>

          <div className="w-full md:w-auto">
            <Card className="w-full md:min-w-[320px]">
              <CardBody className="space-y-3">
                <div className="text-small font-medium">Έλεγχος διαθεσιμότητας</div>
                <p className="text-tiny text-foreground-500">Βρες τι ισχύει ακριβώς στη διεύθυνσή σου.</p>
                <Button as={RouterLink} to="/compare" color="primary" className="w-full">
                  Έναρξη ελέγχου
                </Button>
              </CardBody>
            </Card>
          </div>
        </div>
      </section>

      {/* HIGHLIGHTS */}
      <section className="mt-6">
        <div className="flex flex-wrap gap-2">
          <Chip variant="flat" className="bg-content2">FTTH έως 1000 Mbps</Chip>
          <Chip variant="flat" className="bg-content2">Router Wi‑Fi 6</Chip>
          <Chip variant="flat" className="bg-content2" color="success" >Χωρίς Δέσμευση Συμβολαίου</Chip>
        </div>
      </section>

      {/* FILTER BAR */}
      <section className="mt-6 rounded-2xl border border-default-200 bg-content1/60 p-4">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <Tabs
            selectedKey={tv}
            onSelectionChange={(k) => setTv(String(k) as any)}
            aria-label="Φίλτρο TV"
            variant="underlined"
          >
            <Tab key="without" title="Χωρίς TV" />
            <Tab key="with" title="Με TV" />
            <Tab key="any" title="Όλα" />
          </Tabs>

          <div className="flex flex-1 flex-col gap-3 md:flex-row md:items-center md:justify-end">
            <Select
              aria-label="Ταχύτητα"
              selectionMode="multiple"
              placeholder="Ταχύτητα (πολλαπλή)"
              className="md:max-w-sm"
              selectedKeys={new Set(speeds)}
              onSelectionChange={(keys) => setSpeeds(Array.from(keys as Set<string>))}
            >
              {speedOptions.map((s) => (
                <SelectItem key={s}>{s}</SelectItem>
              ))}
            </Select>

            <div className="flex gap-2">
              <Select aria-label="Ταξινόμηση" selectedKeys={[sort]} onChange={(e) => setSort(e.target.value as any)}>
                <SelectItem key="price">Τιμή</SelectItem>
                <SelectItem key="pricePerMbps">€/Mbps</SelectItem>
              </Select>
              <Select aria-label="Σειρά" selectedKeys={[order]} onChange={(e) => setOrder(e.target.value as any)}>
                <SelectItem key="asc">Αύξουσα</SelectItem>
                <SelectItem key="desc">Φθίνουσα</SelectItem>
              </Select>
            </div>
          </div>
        </div>
      </section>

      {/* LIST */}
      <section className="mt-6">
        {loading ? (
          <div className="space-y-4">
            {[0,1,2].map((i) => (
              <Card key={i} className="border-default-200">
                <CardHeader className="flex items-center gap-3">
                  <Skeleton className="h-8 w-8 rounded-md" />
                  <Skeleton className="h-5 w-48" />
                </CardHeader>
                <Divider />
                <CardBody className="space-y-2">
                  <Skeleton className="h-3 w-40" />
                  <Skeleton className="h-20 w-full" />
                </CardBody>
              </Card>
            ))}
          </div>
        ) : error ? (
          <Card className="border-danger-300">
            <CardBody>
              <div className="text-danger">{error}</div>
              <div className="text-tiny text-foreground-500 mt-1">Δοκίμασε ανανέωση της σελίδας.</div>
            </CardBody>
          </Card>
        ) : filteredPlans.length === 0 ? (
          <Card>
            <CardBody className="flex flex-col items-center justify-center py-10 text-center">
              <img src="/empty-state.svg" alt="Δεν βρέθηκαν" className="mb-4 h-20 w-20 opacity-70" />
              <div className="text-medium font-semibold">Δεν βρέθηκαν πλάνα με αυτά τα φίλτρα</div>
              <div className="text-small text-foreground-500">Άλλαξε επιλογές ή αφαίρεσε φίλτρα.</div>
            </CardBody>
          </Card>
        ) : (
          <div className="space-y-4">
            {filteredPlans.map((plan) => (
              <div id={plan.id} key={plan.id}>
                <PlanCard plan={plan} filters={{
                        tv: "without",
                        speed: [],
                        unlimitedMobile: "true",
                        order: "asc",
                        isStudent: false,
                        hasGigabitVoucher: true
                    }} />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* TRANSPARENCY / FAQ */}
      <section className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-12">
        <div className="md:col-span-7">
          <h2 className="text-xl font-bold">Συχνές ερωτήσεις</h2>
          <div className="mt-4 space-y-4 text-sm leading-relaxed text-foreground-600">
            <details className="rounded-lg border border-default-200 bg-content1 p-4">
              <summary className="cursor-pointer font-medium">Τι διαφορά έχει το FTTH από το VDSL;</summary>
              <p className="mt-2">Το FTTH (οπτική ίνα μέχρι το σπίτι) προσφέρει σταθερές, υψηλές ταχύτητες και χαμηλό latency. Το VDSL χρησιμοποιεί χαλκό στο τελευταίο κομμάτι, άρα οι πραγματικές ταχύτητες μπορεί να επηρεάζονται από την απόσταση.</p>
            </details>
            <details className="rounded-lg border border-default-200 bg-content1 p-4">
              <summary className="cursor-pointer font-medium">Υπάρχει επιδότηση Gigabit Voucher;</summary>
              <p className="mt-2">Σε ορισμένα πακέτα FTTH η τιμή εμφανίζεται ήδη με επιδότηση Gigabit Voucher. Έλεγξε τη διαθεσιμότητα στη διεύθυνσή σου για να δεις αν δικαιούσαι.</p>
            </details>
            <details className="rounded-lg border border-default-200 bg-content1 p-4">
              <summary className="cursor-pointer font-medium">Πότε βλέπω τις τιμές ακριβώς για το σπίτι μου;</summary>
              <p className="mt-2">Κάνε <RouterLink to="/compare" className="underline">Έλεγχο Διαθεσιμότητας</RouterLink> και θα λάβεις αποτελέσματα προσαρμοσμένα στη διεύθυνσή σου.</p>
            </details>
          </div>
        </div>
        <div className="md:col-span-5">
          <Card>
            <CardHeader className="justify-between">
              <div className="font-semibold">Διαφάνεια τιμών</div>
              <Tooltip content="Πληροφορίες για κόστη εγκατάστασης/ενεργοποίησης όπου ισχύουν.">
                <Chip size="sm" variant="flat">Info</Chip>
              </Tooltip>
            </CardHeader>
            <Divider />
            <CardBody className="space-y-2 text-small text-foreground-600">
              <p>Οι τιμές ενημερώνονται από τον πάροχο και μπορεί να διαφέρουν ανά περιοχή ή προωθητική ενέργεια.</p>
              <p>Τυχόν τέλη ενεργοποίησης/εξοπλισμού αναγράφονται στην κάρτα κάθε πλάνου.</p>
              {lastUpdated && (
                <p className="text-tiny text-foreground-500">Τελευταία ενημέρωση δεδομένων: {lastUpdated.toLocaleString("el-GR")}</p>
              )}
            </CardBody>
            <CardFooter>
              <Button as={RouterLink} to="/compare" variant="flat" className="w-full">Έλεγχος διαθεσιμότητας στη διεύθυνσή σου</Button>
            </CardFooter>
          </Card>
        </div>
      </section>
    </div>
  );
}
