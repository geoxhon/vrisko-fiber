import { useEffect } from "react";
import {
  Card,
  CardBody,
  CardHeader,
  CardFooter,
  Chip,
  Button,
  Divider,
  Link,
  Avatar,
} from "@heroui/react";
import { Link as RouterLink } from "react-router-dom";

// ────────────────────────────────────────────────────────────────
// Configure your personal info here
// TODO: Replace with your real details
const DEV = {
  name: "Γιώργος Χονδροματίδης",
  title: "Full‑stack Developer",
  location: "Ελλάδα",
  github: "https://github.com/geoxhon",
  linkedin: "https://www.linkedin.com/in/georgios-chondromatidis-987a25223/",
  email: "geoxhon@icloud.com",
  avatar: "/me.jpg", // optional; place file in /public
};

// Lightweight JSON-LD injector
function JsonLd({ data }: { data: any }) {
  return (
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />
  );
}

export default function AboutPage() {
  // SEO basics
  useEffect(() => {
    document.title = "Σχετικά με το vriskofiber.gr | Πώς λειτουργεί & ποιοι είμαστε";
    const meta = document.querySelector<HTMLMetaElement>('meta[name="description"]')
      ?? (() => { const m = document.createElement('meta'); m.name = 'description'; document.head.appendChild(m); return m; })();
    meta.content = "Μάθε πώς το vriskofiber.gr βρίσκει διαθέσιμα πακέτα Internet (FTTH/VDSL) και πώς διατηρούμε διαφάνεια στις τιμές. Γνώρισε τον δημιουργό και βρες τρόπους επικοινωνίας.";
  }, []);

  const orgLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "vriskofiber.gr",
    url: "https://vriskofiber.gr",
    sameAs: [DEV.github, DEV.linkedin].filter(Boolean),
  };

  const personLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: DEV.name,
    jobTitle: DEV.title,
    url: "https://vriskofiber.gr/about",
    sameAs: [DEV.github, DEV.linkedin].filter(Boolean),
  };

  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      {/* JSON-LD for SEO */}
      <JsonLd data={orgLd} />
      <JsonLd data={personLd} />

      {/* Hero */}
      <section className="rounded-3xl border border-default-200 bg-gradient-to-r from-primary/10 via-content2/60 to-transparent p-6 md:p-10">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
          <div className="space-y-3">
            <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl">
              Σχετικά με το vriskofiber<span className="text-primary">.gr</span>
            </h1>
            <p className="max-w-2xl text-foreground-600">
              Το vriskofiber.gr σε βοηθά να βρεις το σωστό πακέτο Internet για τη διεύθυνσή σου.
              Καθαρά αποτελέσματα, πραγματικές ταχύτητες, σύγκριση τιμών χωρίς φλυαρία.
            </p>
            <div className="flex flex-wrap gap-2">
              <Chip variant="flat">Ανεξάρτητο</Chip>
              <Chip variant="flat">Δωρεάν για όλους</Chip>
              <Chip variant="flat">FTTH & VDSL</Chip>
            </div>
          </div>

          <Card className="w-full md:max-w-sm">
            <CardHeader className="text-medium font-semibold">Γρήγορη εκκίνηση</CardHeader>
            <Divider />
            <CardBody className="space-y-2 text-small text-foreground-600">
              <p>Κάνε έλεγχο διαθεσιμότητας και δες πλάνα για τη διεύθυνσή σου.</p>
            </CardBody>
            <CardFooter>
              <Button as={RouterLink} to="/compare" color="primary" className="w-full">Έλεγχος Διαθεσιμότητας</Button>
            </CardFooter>
          </Card>
        </div>
      </section>

      {/* How it works */}
      <section className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-12">
        <div className="md:col-span-7">
          <h2 className="text-xl font-bold">Πώς λειτουργεί</h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Card>
              <CardBody className="space-y-2">
                <div className="text-medium font-semibold">1. Έλεγχος διεύθυνσης</div>
                <p className="text-small text-foreground-600">Δήμος, ΤΚ, οδός & αριθμός. Ενώνουμε δεδομένα από παρόχους για ακριβή εικόνα.</p>
              </CardBody>
            </Card>
            <Card>
              <CardBody className="space-y-2">
                <div className="text-medium font-semibold">2. Συγκρίνεις πακέτα</div>
                <p className="text-small text-foreground-600">Ταχύτητες, τιμές/μήνα, τέλη, παροχές (router, TV, απεριόριστα κ.λπ.).</p>
              </CardBody>
            </Card>
            <Card>
              <CardBody className="space-y-2">
                <div className="text-medium font-semibold">3. Καθαρή πληροφόρηση</div>
                <p className="text-small text-foreground-600">Δείχνουμε προωθήσεις (π.χ. Gigabit Voucher) και επισημάνσεις για DSL «έως» ταχύτητες.</p>
              </CardBody>
            </Card>
            <Card>
              <CardBody className="space-y-2">
                <div className="text-medium font-semibold">4. Επιλέγεις άφοβα</div>
                <p className="text-small text-foreground-600">Χωρίς «μικρά γράμματα». Πάντα με ημερομηνία τελευταίας ενημέρωσης.</p>
              </CardBody>
            </Card>
          </div>
        </div>

        {/* Developer card */}
        <div className="md:col-span-5">
          <Card className="h-full">
            <CardHeader className="items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <Avatar name={DEV.name} src={DEV.avatar} radius="md" size="lg" />
                <div>
                  <div className="font-semibold">{DEV.name}</div>
                  <div className="text-small text-foreground-500">{DEV.title} • {DEV.location}</div>
                </div>
              </div>
            </CardHeader>
            <Divider />
            <CardBody className="space-y-3 text-small text-foreground-600">
              <p>
                Δημιούργησα το vriskofiber.gr ως το πρώτο μου δημόσιο project μετά από το πέρας των σπουδών μου
              </p>
              <p>
                Η αγορά Internet είναι περίπλοκη. Στόχος: ένα καθαρό εργαλείο
                που δείχνει τι ισχύει στη διεύθυνσή σου, χωρίς φλυαρία και παραπλανητικά «έως».
              </p>

              <div className="flex flex-wrap gap-2">
                <Button as={Link} href={DEV.github} target="_blank" rel="noopener" variant="flat" size="sm">
                  GitHub
                </Button>
                <Button as={Link} href={DEV.linkedin} target="_blank" rel="noopener" variant="flat" size="sm">
                  LinkedIn
                </Button>
                <Button as={Link} href={`mailto:${DEV.email}`} variant="light" size="sm">
                  Επικοινωνία
                </Button>
              </div>
            </CardBody>
          </Card>
        </div>
      </section>

      {/* Transparency */}
      <section className="mt-10">
        <Card>
          <CardHeader className="justify-between">
            <div className="font-semibold">Διαφάνεια & Ακρίβεια</div>
            <Chip size="sm" variant="flat">Last updated: {new Date().toLocaleDateString("el-GR")}</Chip>
          </CardHeader>
          <Divider />
          <CardBody className="space-y-2 text-small text-foreground-600">
            <p>Οι τιμές, παροχές και η διαθεσιμότητα ενημερώνονται από δημόσιες πηγές παρόχων και APIs. Σε περιπτώσεις DSL επισημαίνουμε ότι οι ταχύτητες είναι «έως».</p>
            <p>Σελίδες όπως τα αποτελέσματα αναζήτησης είναι προσωποποιημένες και δεν γίνονται index από μηχανές αναζήτησης.</p>
            <p>Τα αποτελέσματα αναζήτησης καθώς και οι διευθύνσεις σου διαγράφονται αυτόματα μετά το πέρας 24 ωρών.</p>
          </CardBody>
        </Card>
      </section>

      {/* CTA */}
      <section className="mt-10">
        <Card className="border-default-200 bg-content2/60">
          <CardBody className="flex flex-col items-start gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="text-lg font-semibold">Έτοιμος/η να συγκρίνεις;</div>
              <div className="text-small text-foreground-600">Ξεκίνα με έναν γρήγορο έλεγχο διαθεσιμότητας στη διεύθυνσή σου.</div>
            </div>
            <div className="flex gap-2">
              <Button as={RouterLink} to="/compare" color="primary">Έναρξη ελέγχου</Button>
              <Button as={RouterLink} to="/providers/vodafone" variant="flat">Δες πλάνα παρόχων</Button>
            </div>
          </CardBody>
        </Card>
      </section>
    </div>
  );
}
