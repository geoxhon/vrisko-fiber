import React, {useCallback, useEffect, useMemo, useState} from "react";
import {useParams, Link as RouterLink} from "react-router-dom";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  CardFooter,
  Chip,
  Divider,
  Link,
  Skeleton,
  Spinner,
  Select,
  SelectItem,
  Checkbox,
  RadioGroup,
  Radio,
  Switch,
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Tooltip,
} from "@heroui/react";
import {ChevronLeft, SlidersHorizontal, Info, RefreshCcw, Filter, ArrowUpDown} from "lucide-react";
import {providerLogo, providerColor, BASE} from "../constants";
import {normalizeStatus, isActiveStatus, minMonthly, euro, variantLabel} from "../helpers";
import type {SearchResponse, Filters, Plan, Price} from "../types";
import { PlanCardMobile } from "../components/PlanCard";

/*
 * Mobile-first version of the Search Result page.
 * Uses the SAME types, endpoints, and filter contract as desktop.
 */

/* ------------------------------ utilities ------------------------------- */
const defaultFilters: Filters = {
  tv: "without",
  speed: [],
  unlimitedMobile: "false",
  order: "asc",
  isStudent: false,
  hasGigabitVoucher: false,
};

function buildQuery(f: Filters) {
  const q = new URLSearchParams();
  q.set("tv", f.tv); // "without" | "with" | "any"
  if (f.speed.length) q.set("speed", f.speed.join(",")); // e.g. "FTTH_100,FTTH_300"
  q.set("unlimitedMobile", f.unlimitedMobile); // "true" | "false"
  q.set("order", f.order); // "asc" | "desc"
  return q.toString();
}

function useIsMounted() {
  const [m, setM] = useState(false);
  useEffect(() => setM(true), []);
  return m;
}

/* ------------------------------ page ---------------------------------- */
export default function SearchResultMobile() {
  const {id} = useParams<{id: string}>();

  const [data, setData] = useState<SearchResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<number | null>(null);

  // Applied filters (used for API calls)
  const [appliedFilters, setAppliedFilters] = useState<Filters>(defaultFilters);
  // Local filters (used for form state)
  const [localFilters, setLocalFilters] = useState<Filters>(defaultFilters);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const isMounted = useIsMounted();

  const fetchOnce = useCallback(async (opts?: {initial?: boolean}) => {
    if (!id) return;
    if (opts?.initial) setLoading(true);
    try {
      const qs = buildQuery(appliedFilters);
      const r = await fetch(
        `${BASE}/availability/search/${encodeURIComponent(id)}?${qs}`,
        {cache: "no-store", headers: {"Cache-Control": "no-cache"}}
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

  const applyFilters = useCallback(async (next?: Filters) => {
    if (!id) return;
    const payload = next ?? localFilters;
    try {
      const response = await fetch(
        `${BASE}/availability/search/${encodeURIComponent(id)}/filters`,
        {
          method: "PUT",
          headers: {"Content-Type": "application/json"},
          body: JSON.stringify({
            speed: payload.speed, // always include array, even if []
            tv: payload.tv,
            unlimitedMobile: payload.unlimitedMobile,
            order: payload.order,
            isStudent: payload.isStudent,
            hasGigabitVoucher: payload.hasGigabitVoucher,
          }),
        }
      );
      if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);
      // sync local + applied to the just-applied payload to avoid stale state
      setLocalFilters(payload);
      setAppliedFilters(payload);
      setFiltersOpen(false);
      fetchOnce();
    } catch (e: any) {
      setErr(e?.message ?? "Network error");
    }
  }, [id, localFilters, fetchOnce]);

  // Initial load
  useEffect(() => { fetchOnce({initial: true}); }, [fetchOnce]);

  // Poll every 5s while status is active
  useEffect(() => {
    const active = data && isActiveStatus(data.status);
    if (!id || !active) return;
    const iv = setInterval(() => { fetchOnce(); }, 5000);
    return () => clearInterval(iv);
  }, [id, data?.status, fetchOnce]);

  const statusLabel = useMemo(() => {
    const s = data?.status || "";
    if (isActiveStatus(s)) return "Αναζήτηση σε εξέλιξη";
    const n = normalizeStatus(s);
    if (!n) return "";
    if (n === "completed") return "Τα αποτελέσματα είναι έτοιμα";
    return s;
  }, [data?.status]);

  /* ------------------------------ rendering ------------------------------ */
  if (loading) {
    return (
      <div className="mx-auto max-w-[720px] px-4 py-6">
        <MobileHeader
          addressSummary={shortAddress(undefined)}
          onRefresh={() => fetchOnce()}
        />
        <div className="mt-4 space-y-4">
          <ListSkeleton />
        </div>
      </div>
    );
  }

  if (err || !data) {
    return (
      <div className="mx-auto max-w-[720px] px-4 py-12">
        <MobileHeader
          addressSummary={shortAddress(undefined)}
          onRefresh={() => fetchOnce()}
        />
        <Card className="mt-4 border-danger">
          <CardBody className="space-y-3">
            <div className="flex items-center gap-2 text-danger">
              <Info size={16} />
              <p className="font-medium">Κάτι πήγε στραβά</p>
            </div>
            <p className="text-sm text-default-600">{err ?? "Δεν βρέθηκαν αποτελέσματα."}</p>
            <div className="flex gap-2">
              <Button color="primary" onPress={() => fetchOnce()} startContent={<RefreshCcw size={16}/>}>Δοκίμασε ξανά</Button>
            </div>
          </CardBody>
        </Card>
      </div>
    );
  }

  const active = isActiveStatus(data.status);

  return (
    <div className="mx-auto max-w-[720px] min-h-svh bg-background text-foreground">
      <MobileHeader
        addressSummary={shortAddress(data.address)}
        onRefresh={() => fetchOnce()}
      />

      {/* Status bar */}
      {isMounted && (
        <div className="sticky top-14 z-30 bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <Divider />
          <div className="flex items-center gap-2 px-4 py-2 text-sm">
            {active ? (
              <Chip size="sm" variant="flat">Ανανέωση κάθε 5s</Chip>
            ) : (
              <span className="h-2 w-2 rounded-full bg-success" aria-hidden/>
            )}
            <span className="truncate">{statusLabel}</span>
            <div className="ml-auto text-default-500">
              {lastUpdated ? new Intl.DateTimeFormat(undefined, {hour: "2-digit", minute: "2-digit"}).format(lastUpdated) : null}
            </div>
          </div>
          <Divider />
        </div>
      )}

      {/* Content */}
      <div className="space-y-4 p-4 pb-28">

        {/* Plans list */}
        {active ? (
          <LoadingPlansCard />
        ) : (
          <div className="space-y-4">
            {(data.plans ?? []).map((plan) => (
              <PlanCardMobile key={plan.id} plan={plan} filters={localFilters} />
            ))}
          </div>
        )}

        {!active && (data.plans ?? []).length === 0 && (
          <Card>
            <CardBody className="text-default-600">Δεν βρέθηκαν προγράμματα για τα επιλεγμένα φίλτρα.</CardBody>
          </Card>
        )}
      </div>

      {/* Sticky actions */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-default-200 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="mx-auto flex max-w-[720px] items-center gap-2 px-4 py-3">
          <Button fullWidth variant="flat" startContent={<Filter size={16}/>} onPress={() => setFiltersOpen(true)}>
            Φίλτρα
          </Button>
        </div>
      </div>

      {/* Filters modal */}
      <FiltersModal
        isOpen={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        value={localFilters}
        onChange={setLocalFilters}
        onApply={applyFilters}
      />
    </div>
  );
}

/* ---------------------------- child components --------------------------- */
function MobileHeader({addressSummary, onRefresh}: {addressSummary?: string; onRefresh: () => void;}) {
  return (
    <div className="sticky top-0 z-40 border-b border-default-200 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="mx-auto flex max-w-[720px] items-center gap-3 px-3 py-3">
        <Link as={RouterLink} to=".." aria-label="Πίσω">
          <Button isIconOnly variant="light" size="sm"><ChevronLeft/></Button>
        </Link>
        <div className="min-w-0">
          <div className="truncate text-sm font-medium">Διαθέσιμα προγράμματα</div>
          <div className="truncate text-xs text-default-500">{addressSummary || "—"}</div>
        </div>
        <div className="ml-auto flex items-end gap-1">
          <Tooltip content="Ανανέωση">
            <Button isIconOnly variant="light" size="sm" onPress={onRefresh}><RefreshCcw/></Button>
          </Tooltip>
        </div>
      </div>
    </div>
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

function LoadingPlansCard() {
  return (
    <Card className="border-default-200">
      <CardHeader className="flex items-center justify-between">
        <div className="text-lg font-semibold">Φορτώνουμε πλάνα</div>
        <Chip size="sm" variant="flat">Ανανέωση κάθε 5s</Chip>
      </CardHeader>
      <Divider />
      <CardBody className="space-y-2">
        <Skeleton className="h-3 w-48" />
        <Skeleton className="h-3 w-40" />
        <Skeleton className="h-24 w-full" />
      </CardBody>
    </Card>
  );
}

function FiltersModal({isOpen, onClose, value, onChange, onApply}: {
  isOpen: boolean;
  onClose: () => void;
  value: Filters;
  onChange: (f: Filters) => void;
  onApply: (f: Filters) => void;
}) {
  const [v, setV] = useState<Filters>(value);
  useEffect(() => setV(value), [value]);

  const set = <K extends keyof Filters>(key: K, val: Filters[K]) =>
    setV({...v, [key]: val});

  // Keep options IDENTICAL to desktop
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

  const apply = () => { onChange(v); onApply(v); };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="md" placement="bottom">
      <ModalContent>
        {() => (
          <>
            <ModalHeader className="flex items-center justify-between">
              <div className="text-base font-semibold">Φίλτρα</div>
            </ModalHeader>
            <ModalBody className="space-y-6">
              {/* TV */}
              <section className="space-y-2">
                <div className="text-sm font-medium">TV</div>
                <RadioGroup
                  orientation="horizontal"
                  value={v.tv}
                  onValueChange={(val) => set("tv", val as Filters["tv"])}
                >
                  <Radio value="without">Χωρίς TV</Radio>
                  <Radio value="with">Με TV</Radio>
                  <Radio value="any">Όλα</Radio>
                </RadioGroup>
              </section>

              {/* Speed */}
              <section className="space-y-3">
                <div className="text-sm font-medium">Ταχύτητα (μία ή περισσότερες)</div>
                <Select
                  selectionMode="multiple"
                  placeholder="Επίλεξε ταχύτητες"
                  selectedKeys={new Set(v.speed)}
                  onSelectionChange={(keys) => set("speed", Array.from(keys) as Filters["speed"])}
                >
                  {SPEED_OPTIONS.map((o) => (
                    <SelectItem key={o.value}>{o.label}</SelectItem>
                  ))}
                </Select>
              </section>

              {/* Unlimited to mobiles */}
              <section className="space-y-2">
                <Switch
                  isSelected={v.unlimitedMobile === "true"}
                  onValueChange={(b) => set("unlimitedMobile", b ? "true" : "false")}
                >
                  Απεριόριστα προς κινητά
                </Switch>
              </section>

              {/* Order */}
              <section className="space-y-2">
                <div className="text-sm font-medium">Σειρά</div>
                <RadioGroup
                  orientation="horizontal"
                  value={v.order}
                  onValueChange={(val) => set("order", val as Filters["order"])}
                >
                  <Radio value="asc">Αύξουσα</Radio>
                  <Radio value="desc">Φθίνουσα</Radio>
                </RadioGroup>
              </section>

              {/* Student */}
              <section className="space-y-2">
                <Switch
                  isSelected={v.isStudent}
                  onValueChange={(b) => set("isStudent", b)}
                >
                  Φοιτητικό πρόγραμμα
                </Switch>
              </section>

              {/* Gigabit Voucher */}
              <section className="space-y-2">
                <Switch
                  isSelected={v.hasGigabitVoucher}
                  onValueChange={(b) => set("hasGigabitVoucher", b)}
                >
                  Gigabit Voucher
                </Switch>
              </section>
            </ModalBody>
            <ModalFooter>
              <Button variant="light" onPress={onClose}>Κλείσιμο</Button>
              <Button color="primary" onPress={apply}>Εφαρμογή</Button>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  );
}

/* -------------------------------- helpers -------------------------------- */
function shortAddress(addr: SearchResponse["address"] | undefined) {
  if (!addr) return "";
  const parts = [addr.street, addr.streetNumber, addr.postcode, addr.cityId].filter(Boolean);
  return parts.join(" ");
}
