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

export default function Compare() {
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
    return () => { alive = false; };
  }, []);

  // 2) Municipalities when province changes
  useEffect(() => {
    if (!province) { setMunicipalities([]); return; }
    let alive = true;
    setLoadingMunicipalities(true);
    setMunicipality(null);
    setZip(null); setZips([]);
    setStreet(null); setStreets([]);
    setStreetNo(null); setStreetNos([]);

    fetchJSON<Opt[]>(`${BASE}/availability/vodafone/municipalities?provinceId=${encodeURIComponent(province.value)}`)
      .then((rows) => alive && setMunicipalities(rows))
      .finally(() => alive && setLoadingMunicipalities(false));
    return () => { alive = false; };
  }, [province?.value]);

  // 3) Zips when municipality changes
  useEffect(() => {
    if (!province || !municipality) { setZips([]); return; }
    let alive = true;
    setLoadingZips(true);
    setZip(null);
    setStreet(null); setStreets([]);
    setStreetNo(null); setStreetNos([]);

    fetchJSON<Opt[]>(
      `${BASE}/availability/vodafone/zipcodes?provinceId=${encodeURIComponent(province.value)}&cityId=${encodeURIComponent(municipality.value)}`
    )
      .then((rows) => alive && setZips(rows))
      .finally(() => alive && setLoadingZips(false));
    return () => { alive = false; };
  }, [province?.value, municipality?.value]);

  // 4) Streets when zip changes
  useEffect(() => {
    if (!province || !municipality || !zip) { setStreets([]); return; }
    let alive = true;
    setLoadingStreets(true);
    setStreet(null);
    setStreetNo(null); setStreetNos([]);

    fetchJSON<Opt[]>(
      `${BASE}/availability/vodafone/streets?provinceId=${encodeURIComponent(province.value)}&cityId=${encodeURIComponent(municipality.value)}&postcode=${encodeURIComponent(zip.value)}`
    )
      .then((rows) => alive && setStreets(rows))
      .finally(() => alive && setLoadingStreets(false));
    return () => { alive = false; };
  }, [province?.value, municipality?.value, zip?.value]);

  // 5) Street numbers when street changes
  useEffect(() => {
    if (!province || !municipality || !zip || !street) { setStreetNos([]); return; }
    let alive = true;
    setLoadingStreetNos(true);
    setStreetNo(null);

    fetchJSON<Opt[]>(
      `${BASE}/availability/vodafone/street-numbers?provinceId=${encodeURIComponent(province.value)}&cityId=${encodeURIComponent(municipality.value)}&postcode=${encodeURIComponent(zip.value)}&streetName=${encodeURIComponent(street.value)}`
    )
      .then((rows) => alive && setStreetNos(rows))
      .finally(() => alive && setLoadingStreetNos(false));
    return () => { alive = false; };
  }, [province?.value, municipality?.value, zip?.value, street?.value]);

  const canSubmit = useMemo(
    () => !!(province && municipality && zip && street && streetNo),
    [province, municipality, zip, street, streetNo]
  );

  async function onSubmit() {
    if (!canSubmit) return;
    setSubmitting(true);
    try {
      // Your sample shows you want to send the *labels* (Greek names) not the IDs
      const payload = {
        address: {
            provinceId: province!.label,
            cityId: municipality!.label,
            postcode: zip!.value,
            street: street!.value,
            streetNumber: streetNo!.value, 
        },
        isStudent: isStudent,
        hasGigabitVoucher: hasVoucher
        
      };
      const r = await fetch(`${BASE}/availability/search`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!r.ok) throw new Error(`${r.status} ${r.statusText}`);
      const json = await r.json(); // { id, ... }
      if (json?.id) navigate(`/search/${json.id}`);
    } catch (e) {
      // soft error message; you can replace with a toast
      alert("Κάτι πήγε στραβά. Δοκίμασε ξανά.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      {/* Intro / explanation */}
      <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
        <div className="md:col-span-6">
          <h1 className="text-2xl font-semibold tracking-tight">Βρες την καλύτερη σύνδεση Internet στη διεύθυνσή σου</h1>
          <p className="mt-2 text-foreground-500">
            Το <strong>vriskofiber.gr</strong> ελέγχει διαθεσιμότητα και τιμές σε Cosmote, Vodafone και Nova για τη <em>συγκεκριμένη</em> διεύθυνσή σου.
            Εμείς φέρνουμε τα πλάνα, εσύ διαλέγεις αυτό που σε συμφέρει.
          </p>
          <ProviderChips/>
        </div>

        {/* Form Card */}
        <div className="md:col-span-6">
          <Card className="border-default-200">
            <CardHeader className="flex-col items-start gap-1">
              <div className="text-base font-semibold">Έλεγχος διαθεσιμότητας</div>
              <div className="text-tiny text-foreground-500">Συμπλήρωσε τα στοιχεία της διεύθυνσης σου βήμα-βήμα.</div>
            </CardHeader>
            <Divider />
            <CardBody className="space-y-4">
              {/* Νομός */}
              <div>
                <FieldLabel label="Νομός" required />
                {loadingProvinces ? (
                  <Skeleton className="h-10 w-full rounded-lg" />
                ) : (
                  <Select
                    aria-label="Νομός"
                    placeholder="Επίλεξε νομό"
                    selectedKeys={province ? [province.value] : []}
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

              {/* Δήμος */}
              <div>
                <FieldLabel label="Δήμος" required />
                {loadingMunicipalities ? (
                  <Skeleton className="h-10 w-full rounded-lg" />
                ) : (
                  <Select
                    aria-label="Δήμος"
                    placeholder={province ? "Επίλεξε δήμο" : "Πρώτα επίλεξε νομό"}
                    isDisabled={!province}
                    selectedKeys={municipality ? [municipality.value] : []}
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

              {/* ΤΚ */}
              <div>
                <FieldLabel label="Τ.Κ." required />
                {loadingZips ? (
                  <Skeleton className="h-10 w-full rounded-lg" />
                ) : (
                  <Select
                    aria-label="Ταχυδρομικός Κώδικας"
                    placeholder={municipality ? "Επίλεξε Τ.Κ." : "Πρώτα επίλεξε δήμο"}
                    isDisabled={!municipality}
                    selectedKeys={zip ? [zip.value] : []}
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

              {/* Οδός */}
              <div>
                <FieldLabel label="Οδός" required />
                {loadingStreets ? (
                  <Skeleton className="h-10 w-full rounded-lg" />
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
                  >
                    {streets.map((o) => (
                      <AutocompleteItem key={o.value}>{o.label}</AutocompleteItem>
                    ))}
                  </Autocomplete>
                )}
              </div>

              {/* Αριθμός */}
              <div>
                <FieldLabel label="Αριθμός" required />
                {loadingStreetNos ? (
                    <Skeleton className="h-10 w-full rounded-lg" />
                ) : (
                    <Input
                    aria-label="Αριθμός οδού"
                    placeholder={street ? "Εισάγετε αριθμό" : "Πρώτα επίλεξε οδό"}
                    isDisabled={!street}
                    value={streetNo?.label || ""}
                    onChange={(e) => {
                        const v = e.target.value;
                        setStreetNo({ label: v, value: v });
                    }}
                    />
                )}
              </div>
              {/* Options row: Student / Voucher */}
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
            </CardBody>

            <CardFooter className="flex items-center justify-between">
              <Button
                variant="light"
                onPress={() => {
                  setProvince(null);
                  setMunicipality(null);
                  setZip(null);
                  setStreet(null);
                  setStreetNo(null);
                  setMunicipalities([]); setZips([]); setStreets([]); setStreetNos([]);
                }}
              >
                Καθαρισμός
              </Button>
              <Button color="primary" isDisabled={!canSubmit} isLoading={submitting} onPress={onSubmit}>
                Έλεγχος διαθεσιμότητας
              </Button>
            </CardFooter>
          </Card>

          <div className="mt-3 text-tiny text-foreground-500">
            * Τα αποτελέσματα βασίζονται στα επίσημα συστήματα διαθεσιμότητας των παρόχων.
            Ενδέχεται να υπάρχουν αποκλίσεις στις τελικές τιμές και διαθεσιμότητα.
          </div>
        </div>
      </div>

      <Spacer y={8} />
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