import { useEffect, useMemo, useState, useCallback } from "react";
import { useParams, Link as RouterLink } from "react-router-dom";
import {
  Button,
  Card,
  CardBody,
  CardFooter,
  CardHeader,
  Chip,
  Divider,
  Link,
  Skeleton,
  Spinner,
  Select,
  SelectItem,
  Checkbox,
  CheckboxGroup,
  Slider,
  RadioGroup,
  Radio,
  Switch,
  Breadcrumbs,
  BreadcrumbItem,
} from "@heroui/react";

import { providerColor, providerOrder, BASE } from "../constants";
import { normalizeStatus, isActiveStatus, minMonthly, euro, variantLabel } from "../helpers";
import type { SearchResponse, Filters, Plan, Price, ProviderKey } from "../types";
import { providerLogo } from "../constants";
import { ProviderChips } from "../components/ProviderChips";
import { PlanCard } from "../components/PlanCard";

/* ------------------------------- types ---------------------------------- */

function formatSpeedLabel(code: string) {
  if (code === "ADSL") return "ADSL";
  const m = code.match(/([A-Z]+)_?(\d+)?/i);
  if (!m) return code;
  const tech = m[1];
  const speed = m[2] ? `${m[2]} Mbps` : "";
  return [tech, speed].filter(Boolean).join(" ");
}

const defaultFilters: Filters = {
  tv: "without",
  speed: [],
  unlimitedMobile: 'false',
  order: 'asc',
  isStudent: false,
  hasGigabitVoucher: false,
};

function buildQuery(f: Filters) {
  const q = new URLSearchParams();
  q.set("tv", f.tv); // "Internet" | "Internet+TV"
  if (f.speed.length) q.set("speed", f.speed.join(",")); // "FTTH,VDSL"
  q.set("unlimitedMobile", f.unlimitedMobile); // "cosmote,vodafone,nova"
  q.set("order", f.order);
  return q.toString();
}

/* -------------------------------- page ---------------------------------- */
export default function SearchResult() {
  const { id } = useParams<{ id: string }>();
  const [data, setData] = useState<SearchResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<number | null>(null);

  // Applied filters (used for API calls)
  const [appliedFilters, setAppliedFilters] = useState<Filters>(defaultFilters);
  // Local filters (used for form state)
  const [localFilters, setLocalFilters] = useState<Filters>(defaultFilters);

  const fetchOnce = useCallback(async (opts?: { initial?: boolean }) => {
    if (!id) return;
    if (opts?.initial) setLoading(true);
    try {
      const qs = buildQuery(appliedFilters);
      const r = await fetch(
        `${BASE}/availability/search/${encodeURIComponent(id)}?${qs}`,
        { cache: "no-store", headers: { "Cache-Control": "no-cache" } }
      );
      if (!r.ok) throw new Error(`${r.status} ${r.statusText}`);
      const json: SearchResponse = await r.json();
      setData(json);
      setLocalFilters(json.filters);
      setErr(null);
      setLastUpdated(Date.now());
    } catch (e: any) {
      setErr(e?.message ?? "Network error");
    } finally {
      if (opts?.initial) setLoading(false);
    }
  }, [id, appliedFilters]);

  const applyFilters = useCallback(async () => {
    if (!id) return;
    
    try {
      // Call PUT endpoint to update filters
      const response = await fetch(
        `${BASE}/availability/search/${encodeURIComponent(id)}/filters`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            speed: localFilters.speed,
            tv: localFilters.tv,
            unlimitedMobile: localFilters.unlimitedMobile,
            order: localFilters.order,
            isStudent: localFilters.isStudent,
            hasGigabitVoucher: localFilters.hasGigabitVoucher,
          }),
        }
      );

      if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);
      
      // Update applied filters and fetch new data
      setAppliedFilters(localFilters);
      fetchOnce();
    } catch (e: any) {
      setErr(e?.message ?? "Network error");
    }
  }, [id, localFilters, fetchOnce]);

  // Initial load
  useEffect(() => { fetchOnce({ initial: true }); }, [fetchOnce]);

  // Real polling: every 5s while status is active; stops automatically when completed.
  useEffect(() => {
    const active = data && isActiveStatus(data.status);
    if (!id || !active) return;
    const iv = setInterval(() => { fetchOnce(); }, 5000);
    return () => clearInterval(iv);
  }, [id, data?.status, fetchOnce]);

  const allPlans = useMemo(() => data?.plans ?? [], [data?.plans]);

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-6 py-10">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
          <div className="md:col-span-4"><InfoSkeleton /></div>
          <div className="md:col-span-8"><ListSkeleton /></div>
        </div>
      </div>
    );
  }

  if (err || !data) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-16 text-center">
        <div className="text-xl font-semibold">Κάτι πήγε στραβά</div>
        <div className="mt-2 text-foreground-500">{err ?? "Δεν βρέθηκαν αποτελέσματα."}</div>
        <Button as={RouterLink} to="/compare" className="mt-6" variant="flat">Πίσω στη σύγκριση</Button>
      </div>
    );
  }

  const active = isActiveStatus(data.status);

  return (
    <div className="mx-auto max-w-6xl px-6 py-8">
        
      <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
        {/* LEFT COLUMN */}
        <aside className="md:col-span-4">
          {/* Remove sticky positioning - let it scroll naturally with the page */}
          <div className="space-y-4">
            <InfoSidebar data={data} lastUpdated={lastUpdated} onRefresh={() => fetchOnce()} />
            <FiltersCard
              filters={localFilters}
              setFilters={setLocalFilters}
              onApply={applyFilters}
            />
          </div>
        </aside>

        {/* RIGHT COLUMN */}
        <section className="md:col-span-8">
          <div className="mb-3 flex items-center justify-between">
            <div className="text-sm text-foreground-500">
              {active ? "Εκτελείται αναζήτηση…" : `${allPlans.length} ${allPlans.length === 1 ? "πλάνο" : "πλάνα"} συνολικά`}
            </div>
            {!active && (
              <ProviderChips/>
            )}
          </div>

          {active ? (
            <LoadingPlansCard />
          ) : (
            <>
              <div className="space-y-4">
                {allPlans.map(plan => (
                  <PlanCard key={plan.id} plan={plan} filters={localFilters} />
                ))}
              </div>
              <div className="mt-8 flex justify-center md:justify-start">
                <Button as={RouterLink} to="/compare" variant="flat">Νέα αναζήτηση</Button>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}

/* ------------------------------ subcomponents ---------------------------- */

function InfoSidebar({ data, lastUpdated, onRefresh }: { data: SearchResponse; lastUpdated: number | null; onRefresh: () => void }) {
  const { address, availableSpeeds, status, created_at, id } = data;

  return (
    <Card className="h-fit">
      <CardHeader className="flex flex-col gap-2">
        <div className="text-xs text-foreground-500">Αναζήτηση #{id.slice(0, 8)}</div>
        <div className="text-base font-semibold">
          {address.street} {address.streetNumber}
        </div>
        <div className="text-small text-foreground-500">
          {address.cityId}, {address.provinceId} {address.postcode}
        </div>
      </CardHeader>
      <Divider />
      <CardBody className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="text-small text-foreground-500">Κατάσταση</div>
          <Chip size="sm" color={normalizeStatus(status) === "completed" ? "primary" : "default"} variant="flat">
            {status}
          </Chip>
        </div>

        <div>
          <div className="mb-2 text-small text-foreground-500">Διαθέσιμες ταχύτητες</div>
          {availableSpeeds && availableSpeeds.length ? (
            <div className="flex flex-wrap gap-2">
              {availableSpeeds.map(s => (
                <Chip key={s} size="sm" variant="flat">{formatSpeedLabel(s)}</Chip>
              ))}
            </div>
          ) : (
            <div className="text-tiny text-foreground-500">Δεν υπάρχουν διαθέσιμες ταχύτητες προς το παρόν.</div>
          )}
        </div>

        <div className="text-tiny text-foreground-500">
          Δημιουργήθηκε: {new Date(created_at).toLocaleString()}
          {lastUpdated ? ` • Τελευταία ενημέρωση: ${new Date(lastUpdated).toLocaleTimeString()}` : null}
        </div>
      </CardBody>
      <CardFooter className="justify-between">
        <Button as={RouterLink} to="/compare" variant="flat" size="sm">Επεξεργασία διεύθυνσης</Button>
        <Button size="sm" variant="light" onPress={onRefresh}>Ανανέωση</Button>
      </CardFooter>
    </Card>
  );
}

function FiltersCard({
  filters,
  setFilters,
  onApply,
}: {
  filters: Filters;
  setFilters: (f: Filters) => void;
  onApply: () => void;
}) {
  const set = <K extends keyof Filters>(key: K, value: Filters[K]) =>
    setFilters({ ...filters, [key]: value });

  const SPEED_OPTIONS: { value: Filters["speed"][number]; label: string }[] = [
    { value: "ADSL", label: "ADSL" },
    { value: "VDSL_50", label: "VDSL 50" },
    { value: "VDSL_100", label: "VDSL 100" },
    { value: "VDSL_200", label: "VDSL 200" },
    { value: "FTTH_100", label: "FTTH 100" },
    { value: "FTTH_200", label: "FTTH 200" },
    { value: "FTTH_300", label: "FTTH 300" },
    { value: "FTTH_500", label: "FTTH 500" },
    { value: "FTTH_1000", label: "FTTH 1000" },
    { value: "FTTH_3000", label: "FTTH 3000" },
  ];

  return (
    <Card>
      <CardHeader className="justify-between">
        <div className="font-semibold">Φίλτρα</div>
        <Button
          size="sm"
          variant="light"
          onPress={() => {
            setFilters(defaultFilters);
          }}
        >
          Επαναφορά
        </Button>
      </CardHeader>
      <Divider />
      <CardBody className="space-y-5">
        {/* TV */}
        <RadioGroup
          label="TV"
          orientation="horizontal"
          value={filters.tv}
          onValueChange={(v) => set("tv", v as Filters["tv"])}
        >
          <Radio value="without">Χωρίς TV</Radio>
          <Radio value="with">Με TV</Radio>
          <Radio value="any">Όλα</Radio>
        </RadioGroup>

        {/* Speed (multi-select) */}
        <Select
          label="Ταχύτητα (μία ή περισσότερες)"
          selectionMode="multiple"
          placeholder="Επίλεξε ταχύτητες"
          selectedKeys={new Set(filters.speed)}
          onSelectionChange={(keys) =>
            set("speed", Array.from(keys) as Filters["speed"])
          }
        >
          {SPEED_OPTIONS.map((o) => (
            <SelectItem key={o.value}>{o.label}</SelectItem>
          ))}
        </Select>

        {/* Unlimited to mobiles */}
        <Switch
          isSelected={filters.unlimitedMobile === "true"}
          onValueChange={(v) => set("unlimitedMobile", v ? "true" : "false")}
        >
          Απεριόριστα προς κινητά
        </Switch>

        {/* Order */}
        <RadioGroup
          label="Σειρά"
          orientation="horizontal"
          value={filters.order}
          onValueChange={(v) => set("order", v as Filters["order"])}
        >
          <Radio value="asc">Αύξουσα</Radio>
          <Radio value="desc">Φθίνουσα</Radio>
        </RadioGroup>

        {/* Student */}
        <Switch
          isSelected={filters.isStudent}
          onValueChange={(v) => set("isStudent", v)}
        >
          Φοιτητικό πρόγραμμα
        </Switch>

        {/* Gigabit Voucher */}
        <Switch
          isSelected={filters.hasGigabitVoucher}
          onValueChange={(v) => set("hasGigabitVoucher", v)}
        >
          Gigabit Voucher
        </Switch>
      </CardBody>

      <CardFooter className="justify-end gap-2">
        <Button variant="light" onPress={() => setFilters(defaultFilters)}>
          Καθαρισμός
        </Button>
        <Button color="primary" onPress={onApply}>
          Εφαρμογή φίλτρων
        </Button>
      </CardFooter>
    </Card>
  );
}

function LoadingPlansCard() {
  return (
    <Card className="border-default-200">
      <CardHeader className="flex items-center justify-between">
        <div className="text-lg font-semibold">Φορτώνουμε πλάνα</div>
        <Chip size="sm" variant="flat">Ανανέωση κάθε 5s</Chip>
      </CardHeader>
      <Divider />
      <CardBody>
        <div className="flex items-center gap-3">
          <Spinner label="Λήψη διαθέσιμων πλάνων…" />
        </div>
        <div className="mt-6 space-y-4">
          {[0,1,2].map(i => (
            <Card key={i} className="border-default-200">
              <CardHeader><Skeleton className="h-5 w-64" /></CardHeader>
              <Divider />
              <CardBody className="space-y-2">
                <Skeleton className="h-3 w-48" />
                <Skeleton className="h-3 w-40" />
                <Skeleton className="h-20 w-full" />
              </CardBody>
            </Card>
          ))}
        </div>
      </CardBody>
    </Card>
  );
}

/* ------------------------------- skeletons ------------------------------- */
function InfoSkeleton() {
  return (
    <Card className="h-[260px]">
      <CardHeader className="space-y-2">
        <Skeleton className="h-3 w-32" />
        <Skeleton className="h-5 w-56" />
        <Skeleton className="h-3 w-40" />
      </CardHeader>
      <Divider />
      <CardBody className="space-y-3">
        <Skeleton className="h-6 w-24 rounded-full" />
        <Skeleton className="h-6 w-40 rounded-full" />
        <Skeleton className="h-3 w-48" />
      </CardBody>
    </Card>
  );
}
function ListSkeleton() {
  return (
    <div className="space-y-4">
      {[0,1,2].map(i => (
        <Card key={i} className="border-default-200">
          <CardHeader><Skeleton className="h-5 w-56" /></CardHeader>
          <Divider />
          <CardBody className="space-y-2">
            <Skeleton className="h-3 w-48" />
            <Skeleton className="h-3 w-40" />
            <Skeleton className="h-24 w-full" />
          </CardBody>
        </Card>
      ))}
    </div>
  );
}