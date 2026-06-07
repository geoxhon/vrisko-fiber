import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Card,
  CardHeader,
  CardBody,
  CardFooter,
  Button,
  Select,
  SelectItem,
  Autocomplete,
  AutocompleteItem,
  Divider,
  Chip,
  Skeleton,
  Spacer,
  Input,
  Tooltip,
} from "@heroui/react";
import { SelectChip } from "../components/SelectChip";
import { ProviderChips } from "../components/ProviderChips";

const BASE = import.meta.env.VITE_API_URL ?? "http://localhost:3000/api";

/** Simple option shape from your APIs */
type Opt = { value: string; label: string };

type StepKey =
  | "province"
  | "municipality"
  | "zip"
  | "street"
  | "streetNo"
  | "options";

const STEPS: { key: StepKey; title: string; helper?: string }[] = [
  { key: "province", title: "Νομός", helper: "Διάλεξε περιοχή" },
  { key: "municipality", title: "Δήμος", helper: "Διάλεξε δήμο" },
  { key: "zip", title: "Τ.Κ.", helper: "Διάλεξε ταχυδρομικό κώδικα" },
  { key: "street", title: "Οδός", helper: "Γράψε ή διάλεξε οδό" },
  { key: "streetNo", title: "Αριθμός", helper: "Συμπλήρωσε αριθμό" },
  { key: "options", title: "Επιλογές", helper: "Φοιτητής / Voucher" },
];

export default function CompareMobile() {
  const navigate = useNavigate();

  // selections (store the full option to access label+value)
  const [province, setProvince] = useState<Opt | null>(null);
  const [municipality, setMunicipality] = useState<Opt | null>(null);
  const [zip, setZip] = useState<Opt | null>(null);
  const [street, setStreet] = useState<Opt | null>(null);
  const [streetNo, setStreetNo] = useState<Opt | null>(null);

  // data
  const [provinces, setProvinces] = useState<Opt[]>([]);
  const [municipalities, setMunicipalities] = useState<Opt[]>([]);
  const [zips, setZips] = useState<Opt[]>([]);
  const [streets, setStreets] = useState<Opt[]>([]);
  const [streetNos, setStreetNos] = useState<Opt[]>([]);

  // loading flags
  const [loadingProvinces, setLoadingProvinces] = useState(true);
  const [loadingMunicipalities, setLoadingMunicipalities] = useState(false);
  const [loadingZips, setLoadingZips] = useState(false);
  const [loadingStreets, setLoadingStreets] = useState(false);
  const [loadingStreetNos, setLoadingStreetNos] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [isStudent, setIsStudent] = useState(false);
  const [hasVoucher, setHasVoucher] = useState(false);

  // wizard step (0..5)
  const [step, setStep] = useState(0);

  // fetch helpers
  async function fetchJSON<T>(url: string): Promise<T> {
    const r = await fetch(url, { cache: "no-store", headers: { "Cache-Control": "no-cache" } });
    if (!r.ok) throw new Error(`${r.status} ${r.statusText}`);
    return r.json();
  }

  // 1) Provinces on mount
  useEffect(() => {
    let alive = true;
    setLoadingProvinces(true);
    fetchJSON<Opt[]>(`${BASE}/availability/vodafone/provinces`)
      .then((rows) => alive && setProvinces(rows))
      .finally(() => alive && setLoadingProvinces(false));
    return () => {
      alive = false;
    };
  }, []);

  // 2) Municipalities when province changes
  useEffect(() => {
    if (!province) {
      setMunicipalities([]);
      return;
    }
    let alive = true;
    setLoadingMunicipalities(true);
    setMunicipality(null);
    setZip(null);
    setZips([]);
    setStreet(null);
    setStreets([]);
    setStreetNo(null);
    setStreetNos([]);

    fetchJSON<Opt[]>(
      `${BASE}/availability/vodafone/municipalities?provinceId=${encodeURIComponent(province.value)}`
    )
      .then((rows) => alive && setMunicipalities(rows))
      .finally(() => alive && setLoadingMunicipalities(false));
    return () => {
      alive = false;
    };
  }, [province?.value]);

  // 3) Zips when municipality changes
  useEffect(() => {
    if (!province || !municipality) {
      setZips([]);
      return;
    }
    let alive = true;
    setLoadingZips(true);
    setZip(null);
    setStreet(null);
    setStreets([]);
    setStreetNo(null);
    setStreetNos([]);

    fetchJSON<Opt[]>(
      `${BASE}/availability/vodafone/zipcodes?provinceId=${encodeURIComponent(
        province.value
      )}&cityId=${encodeURIComponent(municipality.value)}`
    )
      .then((rows) => alive && setZips(rows))
      .finally(() => alive && setLoadingZips(false));
    return () => {
      alive = false;
    };
  }, [province?.value, municipality?.value]);

  // 4) Streets when zip changes
  useEffect(() => {
    if (!province || !municipality || !zip) {
      setStreets([]);
      return;
    }
    let alive = true;
    setLoadingStreets(true);
    setStreet(null);
    setStreetNo(null);
    setStreetNos([]);

    fetchJSON<Opt[]>(
      `${BASE}/availability/vodafone/streets?provinceId=${encodeURIComponent(
        province.value
      )}&cityId=${encodeURIComponent(municipality.value)}&postcode=${encodeURIComponent(zip.value)}`
    )
      .then((rows) => alive && setStreets(rows))
      .finally(() => alive && setLoadingStreets(false));
    return () => {
      alive = false;
    };
  }, [province?.value, municipality?.value, zip?.value]);

  // 5) Street numbers when street changes (we still fetch but keep free-form input for exact same behavior)
  useEffect(() => {
    if (!province || !municipality || !zip || !street) {
      setStreetNos([]);
      return;
    }
    let alive = true;
    setLoadingStreetNos(true);
    // keep existing UX: free-form number; we only fetch to stay feature-parity with original
    fetchJSON<Opt[]>(
      `${BASE}/availability/vodafone/street-numbers?provinceId=${encodeURIComponent(
        province.value
      )}&cityId=${encodeURIComponent(municipality.value)}&postcode=${encodeURIComponent(
        zip.value
      )}&streetName=${encodeURIComponent(street.value)}`
    )
      .then((rows) => alive && setStreetNos(rows))
      .finally(() => alive && setLoadingStreetNos(false));
    return () => {
      alive = false;
    };
  }, [province?.value, municipality?.value, zip?.value, street?.value]);

  const canSubmit = useMemo(
    () => !!(province && municipality && zip && street && streetNo),
    [province, municipality, zip, street, streetNo]
  );

  // helpers ---------------------------------------------------------------
  const stepIsValid = (i: number) => {
    switch (STEPS[i].key) {
      case "province":
        return !!province;
      case "municipality":
        return !!municipality;
      case "zip":
        return !!zip;
      case "street":
        return !!street;
      case "streetNo":
        return !!streetNo?.value;
      case "options":
        return true;
      default:
        return false;
    }
  };

  const goNext = () => setStep((s) => Math.min(s + 1, STEPS.length - 1));
  const goBack = () => setStep((s) => Math.max(s - 1, 0));
  const goTo = (i: number) => setStep(() => i);

  function resetAll() {
    setProvince(null);
    setMunicipality(null);
    setZip(null);
    setStreet(null);
    setStreetNo(null);
    setMunicipalities([]);
    setZips([]);
    setStreets([]);
    setStreetNos([]);
    setIsStudent(false);
    setHasVoucher(false);
    setStep(0);
  }

  async function onSubmit() {
    if (!canSubmit) return;
    setSubmitting(true);
    try {
      const payload = {
        address: {
          provinceId: province!.label,
          cityId: municipality!.label,
          postcode: zip!.value,
          street: street!.value,
          streetNumber: streetNo!.value,
        },
        isStudent: isStudent,
        hasGigabitVoucher: hasVoucher,
      };
      const r = await fetch(`${BASE}/availability/search`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!r.ok) throw new Error(`${r.status} ${r.statusText}`);
      const json = await r.json(); // { id, ... }
      if (json?.id) navigate(`/search/${json.id}`);
    } catch {
      alert("Κάτι πήγε στραβά. Δοκίμασε ξανά.");
    } finally {
      setSubmitting(false);
    }
  }

  // auto-advance on select for snappy mobile UX
  useEffect(() => {
    if (province && step === 0) goNext();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [province?.value]);
  useEffect(() => {
    if (municipality && step === 1) goNext();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [municipality?.value]);
  useEffect(() => {
    if (zip && step === 2) goNext();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [zip?.value]);
  useEffect(() => {
    if (street && step === 3) goNext();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [street?.value]);

  // UI -------------------------------------------------------------------
  return (
    <div className="mx-auto w-full">
      {/* Title + chips */}
      <div className="px-1">
        <h1 className="text-lg font-semibold leading-tight">
          Βρες την καλύτερη σύνδεση Internet στη διεύθυνσή σου
        </h1>
        <p className="mt-1 text-tiny text-foreground-500">
          Το <strong>vriskofiber.gr</strong> ελέγχει διαθεσιμότητα και τιμές σε Cosmote, Vodafone και Nova για τη
          <em> συγκεκριμένη</em> διεύθυνσή σου.
        </p>
        <ProviderChips/>
      </div>

      <Spacer y={4} />

      {/* Step card with STEPPER (progress bar removed) */}
      <Card className="border-default-200">
        <CardHeader className="flex-col items-stretch gap-2">
          <Stepper
            steps={STEPS}
            current={step}
            onStepClick={(i) => {
              // allow going back to any previous step; prevent jumping forward past current
              if (i <= step) goTo(i);
            }}
          />

        </CardHeader>

        <Divider />
        <CardBody className="space-y-4">
          {/* Province */}
          {step === 0 && (
            <div>
              <FieldLabel label="Νομός" required />
              {loadingProvinces ? (
                <Skeleton className="h-12 w-full rounded-xl" />
              ) : (
                <Select
                  aria-label="Νομός"
                  placeholder="Επίλεξε νομό"
                  selectedKeys={province ? [province.value] : []}
                  classNames={{ trigger: "h-12" }}
                  onChange={(e) => {
                    const v = e.target.value;
                    const found = provinces.find((o) => o.value === v) || null;
                    setProvince(found);
                  }}
                >
                  {provinces.map((o) => (
                    <SelectItem key={o.value}>{o.label}</SelectItem>
                  ))}
                </Select>
              )}
            </div>
          )}

          {/* Municipality */}
          {step === 1 && (
            <div>
              <FieldLabel label="Δήμος" required />
              {loadingMunicipalities ? (
                <Skeleton className="h-12 w-full rounded-xl" />
              ) : (
                <Select
                  aria-label="Δήμος"
                  placeholder={province ? "Επίλεξε δήμο" : "Πρώτα επίλεξε νομό"}
                  isDisabled={!province}
                  selectedKeys={municipality ? [municipality.value] : []}
                  classNames={{ trigger: "h-12" }}
                  onChange={(e) => {
                    const v = e.target.value;
                    const found = municipalities.find((o) => o.value === v) || null;
                    setMunicipality(found);
                  }}
                >
                  {municipalities.map((o) => (
                    <SelectItem key={o.value}>{o.label}</SelectItem>
                  ))}
                </Select>
              )}
            </div>
          )}

          {/* Zip */}
          {step === 2 && (
            <div>
              <FieldLabel label="Τ.Κ." required />
              {loadingZips ? (
                <Skeleton className="h-12 w-full rounded-xl" />
              ) : (
                <Select
                  aria-label="Ταχυδρομικός Κώδικας"
                  placeholder={municipality ? "Επίλεξε Τ.Κ." : "Πρώτα επίλεξε δήμο"}
                  isDisabled={!municipality}
                  selectedKeys={zip ? [zip.value] : []}
                  classNames={{ trigger: "h-12" }}
                  onChange={(e) => {
                    const v = e.target.value;
                    const found = zips.find((o) => o.value === v) || null;
                    setZip(found);
                  }}
                >
                  {zips.map((o) => (
                    <SelectItem key={o.value}>{o.label}</SelectItem>
                  ))}
                </Select>
              )}
            </div>
          )}

          {/* Street */}
          {step === 3 && (
            <div>
              <FieldLabel label="Οδός" required />
              {loadingStreets ? (
                <Skeleton className="h-12 w-full rounded-xl" />
              ) : (
                <Autocomplete
                  aria-label="Οδός"
                  placeholder={zip ? "Γράψε ή διάλεξε οδό" : "Πρώτα επίλεξε Τ.Κ."}
                  isDisabled={!zip}
                  selectedKey={street?.value}
                  onSelectionChange={(key) => {
                    const v = String(key);
                    const found = streets.find((o) => o.value === v) || null;
                    setStreet(found);
                  }}
                  allowsCustomValue={false}
                  classNames={{
                    base: "",
                    listbox: "max-h-64",
                  }}
                >
                  {streets.map((o) => (
                    <AutocompleteItem key={o.value}>{o.label}</AutocompleteItem>
                  ))}
                </Autocomplete>
              )}
            </div>
          )}

          {/* Street number */}
          {step === 4 && (
            <div>
              <FieldLabel label="Αριθμός" required />
              {loadingStreetNos ? (
                <Skeleton className="h-12 w-full rounded-xl" />
              ) : (
                <Input
                  aria-label="Αριθμός οδού"
                  placeholder={street ? "Εισάγετε αριθμό" : "Πρώτα επίλεξε οδό"}
                  isDisabled={!street}
                  value={streetNo?.label || ""}
                  classNames={{ inputWrapper: "h-12" }}
                  inputMode="text"
                  onChange={(e) => {
                    const v = e.target.value;
                    setStreetNo(v ? { label: v, value: v } : null);
                  }}
                />
              )}
              {streetNos.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1">
                  {streetNos.slice(0, 8).map((s) => (
                    <button
                      key={s.value}
                      onClick={() => setStreetNo(s)}
                      className={`rounded-full border px-2 py-1 text-tiny ${
                        streetNo?.value === s.value
                          ? "border-primary bg-primary/10"
                          : "border-default-200"
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Options */}
          {step === 5 && (
            <div className="space-y-3">
              <FieldLabel label="Επιλογές" />
              <div className="flex flex-wrap items-center gap-3">
                <SelectChip
                  selected={isStudent}
                  onChange={setIsStudent}
                  color="secondary"
                  ariaLabel="Είμαι Φοιτητής"
                >
                  <span className="text-base">🎓</span>
                  <span>Είμαι Φοιτητής</span>
                </SelectChip>

                <Tooltip
                  showArrow
                  offset={6}
                  placement="top"
                  delay={200}
                  closeDelay={100}
                  content={
                    <div className="max-w-xs text-tiny leading-snug">
                      Το <strong>Gigabit Voucher</strong> είναι κρατική επιδότηση για σύνδεση
                      υπερ-υψηλής ταχύτητας (συνήθως FTTH). Προσφέρει έκπτωση στο μηνιαίο πάγιο
                      (και συχνά στην εγκατάσταση) για συγκεκριμένο χρονικό διάστημα, σε
                      επιλέξιμες διευθύνσεις/πολίτες. Όταν είναι ενεργό, οι τιμές με την ένδειξη
                      <em> Gigabit Voucher</em> είναι ήδη μειωμένες.
                    </div>
                  }
                >
                  <div>
                    <SelectChip
                      selected={hasVoucher}
                      onChange={setHasVoucher}
                      color="success"
                      ariaLabel="Έχω Gigabit Voucher"
                    >
                      <span className="text-base">🎁</span>
                      <span>Έχω Gigabit Voucher</span>
                    </SelectChip>
                  </div>
                </Tooltip>
              </div>
            </div>
          )}
        </CardBody>

        <CardFooter className="flex items-center justify-between">
          <div className="text-tiny text-foreground-500">
            * Τα αποτελέσματα βασίζονται στα επίσημα συστήματα διαθεσιμότητας των παρόχων.
          </div>
        </CardFooter>
      </Card>

      {/* Sticky action bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-default-200 bg-background/90 px-3 pb-[calc(env(safe-area-inset-bottom,0)+12px)] pt-3 backdrop-blur-md supports-[backdrop-filter]:bg-background/70">
        <div className="mx-auto flex w-full max-w-md items-center gap-2 sm:max-w-lg">
          {step < STEPS.length - 1 ? (
            <>
              <Button
                variant="flat"
                className="flex-1"
                onPress={goBack}
                isDisabled={step === 0}
              >
                Πίσω
              </Button>
              <Button
                color="primary"
                className="flex-[2]"
                onPress={goNext}
                isDisabled={!stepIsValid(step)}
              >
                Επόμενο
              </Button>
            </>
          ) : (
            <Button
              color="primary"
              className="w-full"
              isDisabled={!canSubmit}
              isLoading={submitting}
              onPress={onSubmit}
            >
              Έλεγχος διαθεσιμότητας
            </Button>
          )}
        </div>
      </div>

      <Spacer y={10} />
    </div>
  );
}

/* ------------------------------- tiny UI bits ---------------------------- */
function FieldLabel({ label, required = false }: { label: string; required?: boolean }) {
  return (
    <div className="mb-1 text-tiny font-medium text-foreground-500">
      {label} {required && <span className="text-danger">*</span>}
    </div>
  );
}

/** Simple, accessible horizontal stepper */
function Stepper({
  steps,
  current,
  onStepClick,
}: {
  steps: { title: string }[];
  current: number;
  onStepClick: (i: number) => void;
}) {
  return (
    <ol className="flex w-full items-stretch gap-2 overflow-x-auto py-1" aria-label="Βήματα">
      {steps.map((s, i) => {
        const state = i < current ? "done" : i === current ? "current" : "upcoming";
        const circleBase =
          "grid h-7 w-7 shrink-0 place-items-center rounded-full text-tiny transition-all";
        const lineBase = "mx-1 hidden h-[2px] flex-1 self-center rounded-full sm:block";
        return (
          <li
            key={s.title}
            className="flex min-w-0 flex-1 items-center"
            aria-current={i === current ? "step" : undefined}
          >
            {/* Node */}
            <button
              type="button"
              onClick={() => onStepClick(i)}
              disabled={i > current}
              className="flex min-w-0 flex-col items-center gap-1 text-center disabled:cursor-default"
              aria-label={s.title}
            >
              <span
                className={
                  circleBase +
                  " " +
                  (state === "done"
                    ? "bg-primary text-primary-foreground"
                    : state === "current"
                    ? "ring-2 ring-primary text-primary"
                    : "bg-default-200 text-foreground-500")
                }
              >
                {state === "done" ? "✓" : i + 1}
              </span>
              <span
                className={
                  "max-w-[72px] truncate text-[10px] leading-tight " +
                  (state === "current" ? "font-medium text-foreground" : "text-foreground-500")
                }
                title={s.title}
              >
                {s.title}
              </span>
            </button>

            {/* Connector line (to next) */}
            {i < steps.length - 1 && (
              <span
                className={
                  lineBase +
                  " " +
                  (i < current ? "bg-primary" : "bg-default-200")
                }
                aria-hidden="true"
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}