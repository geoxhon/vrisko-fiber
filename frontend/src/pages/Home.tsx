import { useEffect } from "react";
import { Link as RouterLink } from "react-router-dom";
import {
  Button,
  Card,
  CardBody,
  CardFooter,
  CardHeader,
  Chip,
  Divider,
  Link,
  Accordion,
  AccordionItem,
} from "@heroui/react";
import { motion } from "framer-motion";
import { ProviderChips } from "../components/ProviderChips";
import type { ProviderKey } from "../types";
import { providerColor, providerName } from "../constants";

// -----------------------------------------------------------------------------
// SEO helpers
function JsonLd({ data }: { data: any }) {
  return (
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />
  );
}

// -----------------------------------------------------------------------------
// Demo data just for the homepage cards (static content)

type Plan = {
  provider: ProviderKey;
  name: string;
  speed: string;
  price: number; // €/μήνα
  term?: number; // μήνες
  extras?: string[];
};


const demoPlans: Plan[] = [
  {
    provider: "dei",
    name: "Fiber 1000",
    speed: "1000 Mbps",
    price: 19.90,
    term: 24,
    extras: ["Wi‑Fi 6 router", "Δωρεάν ενεργοποίηση"],
  },
  {
    provider: "hcn",
    name: "Fiber 500",
    speed: "500 Mbps",
    price: 21,
    term: 0,
    extras: ["Απεριόριστα Σταθερά", "Απεριόριστα Κινητά", "Wi‑Fi 6 router", "Τέλος ενεργοποίησης €55"],
  },
  {
    provider: "nova",
    name: "Fiber 300",
    speed: "300 Mbps",
    price: 27.22,
    term: 24,
    extras: ["Απεριόριστα Σταθερά", "Απεριόριστα Κινητά", "Wi-Fi 6 router", "Δωρεάν Ενεργοποιήση", "Επιδότηση Gigabit Voucher"],
  },
];

export default function Home() {
  // Basic SEO for the homepage
  useEffect(() => {
    document.title = "Σύγκριση Internet στην Ελλάδα | FTTH & VDSL τιμές | vriskofiber.gr";
    const meta =
      document.querySelector<HTMLMetaElement>('meta[name="description"]') ||
      (() => {
        const m = document.createElement("meta");
        m.name = "description";
        document.head.appendChild(m);
        return m;
      })();
    meta.content =
      "Σύγκρινε πακέτα Internet από Cosmote, Vodafone και Nova. Πραγματικές τιμές ανά μήνα, ταχύτητες, τέλη και προσφορές. Έλεγχος διαθεσιμότητας στη διεύθυνσή σου.";

    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.appendChild(canonical);
    }
    canonical.href = window.location.origin + "/";
  }, []);

  const websiteLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "vriskofiber.gr",
    url: "https://vriskofiber.gr",
    potentialAction: {
      "@type": "SearchAction",
      target: "https://vriskofiber.gr/search?q={query}",
      "query-input": "required name=query",
    },
  };

  return (
    <div className="flex flex-col gap-16">
      {/* JSON‑LD (SEO) */}
      <JsonLd data={websiteLd} />

      {/* HERO */}
      <section className="relative overflow-hidden rounded-3xl border border-default-200 bg-content1">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(60rem_30rem_at_50%_-10%,hsl(var(--heroui-primary)/.18),transparent)]"
        />
        <div className="relative mx-auto max-w-6xl px-6 py-16">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-6 text-center"
          >
            <Chip size="sm" variant="flat" color="primary" className="mx-auto">
              Ελλάδα • Σταθερό Internet
            </Chip>

            <h1 className="text-4xl font-extrabold tracking-tight md:text-5xl">
              Σύγκρινε πακέτα Internet σε δευτερόλεπτα.
              <span className="text-primary"> Εξοικονόμησε κάθε μήνα.</span>
            </h1>

            <p className="mx-auto max-w-2xl text-foreground-600">
              Το <strong>vriskofiber.gr</strong> συγκεντρώνει πακέτα από Cosmote, Vodafone, Nova, HCN και ΔΕΗ Fiber ώστε να
              βλέπεις καθαρά τιμές, ταχύτητες, τέλη και προσφορές — όλα σε ένα μέρος.
              Χωρίς φλυαρία, μόνο ξεκάθαρες συγκρίσεις.
            </p>

            <div className="flex items-center justify-center gap-3">
              <Button as={RouterLink} to="/compare" color="primary" size="lg">
                Ξεκίνα σύγκριση
              </Button>
              <Button as={RouterLink} to="/about" variant="flat" size="lg">
                Πώς λειτουργεί
              </Button>
            </div>

            <div className="flex justify-center">
              <ProviderChips/>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ΑΞΙΑ / ΠΛΕΟΝΕΚΤΗΜΑΤΑ */}
      <section className="mx-auto grid max-w-6xl grid-cols-1 gap-6 px-6 md:grid-cols-3">
        <FeatureCard
          title="Διαφανείς τιμές"
          desc="Εμφανίζουμε συνολικό μηνιαίο κόστος και τυχόν εφάπαξ τέλη — πάντα η πραγματική τιμή."
        />
        <FeatureCard
          title="Δίκαιες συγκρίσεις"
          desc="Φίλτρα ανά ταχύτητα, διάρκεια συμβολαίου και παροχές για να συγκρίνεις ισοδύναμα πακέτα."
        />
        <FeatureCard
          title="Ανεξάρτητο & δωρεάν"
          desc="Χωρίς διαφημίσεις ή paywall. Δίνουμε έμφαση στην αξία και τη διαφάνεια."
        />
      </section>

      {/* ΔΗΜΟΦΙΛΗ ΠΑΚΕΤΑ (demo) */}
      <section className="mx-auto max-w-6xl px-6">
        <div className="mb-4 flex items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-semibold">Δημοφιλή τώρα</h2>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {demoPlans.map((plan) => (
            <PlanCard key={plan.provider + plan.name} plan={plan} />
          ))}
        </div>
      </section>

      {/* ΠΩΣ ΛΕΙΤΟΥΡΓΕΙ */}
      <section className="mx-auto max-w-6xl px-6">
        <div className="mb-6 text-center">
          <h2 className="text-2xl font-semibold">Πώς λειτουργεί</h2>
          <p className="text-foreground-500">Τρία γρήγορα βήματα για την καλύτερη επιλογή.</p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <Step
            n={1}
            title="Πες μας τι χρειάζεσαι"
            text="Επίλεξε ταχύτητα, διάρκεια συμβολαίου και παροχές (router, static IP, TV)."
          />
          <Step
            n={2}
            title="Συγκρίνουμε την αγορά"
            text="Δες πακέτα από Cosmote, Vodafone, Nova, HCN και ΔΕΗ Fiber με καθαρές τιμές — μαζί με τέλη και προσφορές."
          />
          <Step n={3} title="Διάλεξε & προχώρησε" text="Επίλεξε το καλύτερο value και συνέχισε στον πάροχο. Τα υπόλοιπα τα ετοιμάζουμε μαζί." />
        </div>
      </section>

      {/* ΣΥΧΝΕΣ ΕΡΩΤΗΣΕΙΣ */}
      <section className="mx-auto max-w-4xl px-6">
        <h2 className="mb-4 text-2xl font-semibold text-center">Συχνές ερωτήσεις</h2>
        <Accordion selectionMode="multiple" variant="splitted">
          <AccordionItem key="1" aria-label="Είναι δωρεάν;" title="Είναι το vriskofiber.gr δωρεάν;">
            Ναι — η χρήση του vriskofiber.gr είναι εντελώς δωρεάν. Ενδέχεται να λαμβάνουμε μικρή προμήθεια σύστασης από
            παρόχους, όμως η κατάταξη βασίζεται στην αξία και τη διαφάνεια, όχι σε διαφημίσεις.
          </AccordionItem>
          <AccordionItem key="2" aria-label="Ακρίβεια τιμών;" title="Είναι ακριβείς οι τιμές;">
            Διατηρούμε τα πακέτα ενημερωμένα και εμφανίζουμε την πραγματική μηνιαία τιμή, συμπεριλαμβάνοντας τυχόν
            τέλη εγκατάστασης ή περιορισμένες προσφορές.
          </AccordionItem>
          <AccordionItem key="3" aria-label="Κάλυψη περιοχής;" title="Καλύπτετε την περιοχή μου;">
            Παρουσιάζουμε εθνικά διαθέσιμα πακέτα. Η διαθεσιμότητα ανά διεύθυνση επιβεβαιώνεται στη ροή του παρόχου
            πριν την οριστικοποίηση.
          </AccordionItem>
        </Accordion>
      </section>

      {/* ΤΕΛΙΚΟ CTA */}
      <section className="mx-auto max-w-6xl px-6">
        <Card className="border-primary/30 bg-primary/5">
          <CardBody className="flex flex-col items-center gap-4 text-center md:flex-row md:justify-between md:text-left">
            <div>
              <h3 className="text-xl font-semibold">Έτοιμος/η να εξοικονομήσεις στο Internet;</h3>
              <p className="text-foreground-500">Σύγκρινε πακέτα από Cosmote, Vodafone και Nova σε λίγα λεπτά.</p>
            </div>
            <div className="flex gap-3">
              <Button as={RouterLink} to="/compare" color="primary" size="lg">
                Ξεκίνα σύγκριση
              </Button>
              <Button as={RouterLink} to="/about" variant="flat" size="lg">
                Μάθε περισσότερα
              </Button>
            </div>
          </CardBody>
        </Card>
        <p className="mt-3 text-center text-tiny text-foreground-400">
          Χρησιμοποιώντας το vriskofiber.gr αποδέχεσαι τους {" "}
          <Link as={RouterLink} to="/terms">Όρους χρήσης</Link> και την {" "}
          <Link as={RouterLink} to="/privacy">Πολιτική απορρήτου</Link>.
        </p>
      </section>
    </div>
  );
}

/* ------------------------------- subcomponents ------------------------------ */

function FeatureCard({ title, desc }: { title: string; desc: string }) {
  return (
    <Card>
      <CardHeader className="text-lg font-semibold">{title}</CardHeader>
      <CardBody className="text-foreground-600">{desc}</CardBody>
    </Card>
  );
}

function PlanCard({ plan }: { plan: Plan }) {
  return (
    <Card className="h-full">
      <CardHeader className="flex items-center justify-between">
        <Chip color={providerColor[plan.provider]} variant="flat">{providerName[plan.provider]}</Chip>
        <span className="text-sm text-foreground-500">{plan.speed}</span>
      </CardHeader>
      <CardBody className="space-y-3">
        <div className="text-lg font-medium">{plan.name}</div>
        <Divider />
        <div className="flex items-end gap-2">
          <div className="text-3xl font-extrabold">€{plan.price.toFixed(2)}</div>
          <div className="pb-1 text-foreground-500">/ μήνα</div>
        </div>
        {plan.term ? (
          <div className="text-small text-foreground-500">{plan.term}-μηνη δέσμευση</div>
        ) : <div className="text-small text-green-500">Χωρίς Δέσμευση</div>}
        {plan.extras && plan.extras.length > 0 ? (
          <ul className="mt-1 list-disc pl-5 text-small text-foreground-600">
            {plan.extras.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
        ) : null}
      </CardBody>
      <CardFooter className="justify-between">
        <Button as={RouterLink} to="/compare" color="primary" size="sm">
          Έλεγχος Διαθεσιμότητας
        </Button>
      </CardFooter>
    </Card>
  );
}

function Step({ n, title, text }: { n: number; title: string; text: string }) {
  return (
    <Card className="h-full">
      <CardHeader className="flex items-center gap-3">
        <div className="grid h-8 w-8 place-items-center rounded-full bg-primary text-primary-foreground font-semibold">
          {n}
        </div>
        <div className="text-lg font-semibold">{title}</div>
      </CardHeader>
      <CardBody className="text-foreground-600">{text}</CardBody>
    </Card>
  );
}