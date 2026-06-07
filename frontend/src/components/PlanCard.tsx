import { Card, CardHeader, Chip, Divider, CardBody, CardFooter, Button } from "@heroui/react";
import { providerColor, providerLogo, providerWebsites } from "../constants";
import { minMonthly, variantLabel, euro } from "../helpers";
import type { Plan, Filters } from "../types";
import { Link } from "react-router-dom";

export function PlanCard({ plan, filters }: { plan: Plan, filters: Filters }) {
  const min = minMonthly(plan.prices);
  const color = providerColor[plan.provider.key];
  console.log(plan);
  const variants = plan.prices.map(v => ({
    label: variantLabel(v.variant),
    monthly: euro(v.monthly),
    list: v.listPrice ? euro(v.listPrice) : null,
    voucher: v.voucherApplied === true,
  }));
  const hasTV = plan.bundleType === "Internet+TV" || plan.tv?.includesTV;
  const isDSL = /dsl/i.test(plan.technology);

  return (
    <Card className="border-default-200">
      {/* HEADER: logo + title */}
      <CardHeader className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <img
            src={providerLogo[plan.provider.key]}
            alt={`${plan.provider.name} logo`}
            className="h-8 w-8 shrink-0 rounded-md object-contain"
            loading="lazy"
          />
          <div className="space-y-1">
            <div className="font-medium leading-tight">{plan.displayName}</div>
            <div className="text-tiny text-foreground-500 leading-tight">
              {plan.provider.name}
            </div>
          </div>
        </div>
        <Chip color={color} variant="flat">{plan.provider.name}</Chip>
      </CardHeader>

      <Divider />

      <CardBody className="space-y-4">
        {/* SPEED PANEL – prominent */}
        <div className="rounded-xl border border-default-200 bg-content2 px-4 py-3">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                {/* LEFT: 'ΕΩΣ' badge (DSL only) + speeds */}
                <div className="flex items-center gap-3">
                {isDSL && (
                    <span
                    className="
                        px-2 py-1 rounded-md
                        text-xs sm:text-sm font-extrabold uppercase tracking-widest
                        bg-warning-100 text-warning-700
                    "
                    >
                    ΕΩΣ
                    </span>
                )}
                <div className="flex items-baseline gap-3">
                    <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-extrabold tracking-tight tabular-nums">{plan.downMbps}</span>
                    <span className="text-small font-medium">Mbps ↓</span>
                    </div>
                    <span className="text-foreground-400">/</span>
                    <div className="flex items-baseline gap-2">
                    <span className="text-xl font-semibold tracking-tight tabular-nums">{plan.upMbps}</span>
                    <span className="text-tiny font-medium">Mbps ↑</span>
                    </div>
                </div>
                </div>

                {/* RIGHT: tech chip */}
                <Chip size="sm" variant="flat">{plan.technology}</Chip>
            </div>

            {/* DSL warning note */}
            {isDSL && (
                <p className="mt-2 text-tiny text-warning-600">
                ⚠️ Προσοχή: Οι πραγματικές ταχύτητες μπορεί να διαφέρουν από τις ονομαστικές
                σε δίκτυα DSL (ADSL/VDSL), λόγω απόστασης από το Α/Κ/ΚΑΦΑΟ, ποιότητας γραμμής και παρεμβολών.
                </p>
            )}    
        </div>

        {/* PRICE / BUNDLE ROW */}
        <div className="flex items-end justify-between">
          <div className="text-tiny text-foreground-500">{plan.bundleType}</div>
          <div className="text-right">
            <div className="text-xl font-extrabold">{euro(plan.displayPrice)}</div>
            <div className="text-tiny text-foreground-500">/ μήνα</div>
          </div>
        </div>

        {/* FEATURES */}
        <div className="flex flex-wrap gap-2">
          {hasTV && <Chip size="sm" variant="flat">TV</Chip>}
          {plan.voice?.landlineUnlimited && <Chip size="sm" variant="flat">Απεριόριστα σταθερά</Chip>}
          {plan.voice?.mobileUnlimited && <Chip size="sm" variant="flat">Απεριόριστα κινητά</Chip>}
          {!!plan.voice?.mobileMinutes && <Chip size="sm" variant="flat">{plan.voice.mobileMinutes}′ κινητά</Chip>}
          {typeof plan.contractMonths === "number" && <Chip size="sm" variant="flat">{plan.contractMonths} μήνες</Chip>}
          {plan.perks?.router && <Chip size="sm" variant="flat">{plan.perks.router}</Chip>}
          {plan.perks?.tvBonus && <Chip size="sm" variant="flat">{"Δώρο: " + plan.perks.tvBonus}</Chip>}
          {plan.isStudentOffer && <Chip size="sm" color="secondary" variant="flat">{"🎓Φοιτητικό Πρόγραμμα"}</Chip>}
          {plan.fees?.activationFee != null && (
            <Chip size="sm" color={color} variant="flat">Τέλος ενεργοποίησης €{plan.fees.activationFee}</Chip>
          )}
        </div>

        {/* PRICE VARIANTS */}
        <div className="space-y-1">
          {variants.map((v, i) => (
            <div key={i} className="flex items-center justify-between text-small">
              <span className="text-foreground-500">
                {v.label}{(v.voucher && filters.hasGigabitVoucher) ? " (Τιμή με Gigabit Voucher)" : ""}
              </span>
              <span className="font-medium">
                {v.list && (v.voucher && filters.hasGigabitVoucher) ? <span className="">{v.list}</span> : <span className="">{v.monthly}</span>}
                {v.list && (v.voucher && filters.hasGigabitVoucher) ? <span className="ml-2 text-foreground-500 line-through">{v.monthly}</span> : null}
              </span>
            </div>
          ))}
        </div>

        {/* TV DETAILS (optional) */}
        {plan.tv?.package || plan.tv?.channels || plan.tv?.platforms?.length ? (
          <div className="text-tiny text-foreground-500">
            {plan.tv.package ? `Πακέτο: ${plan.tv.package}` : null}
            {typeof plan.tv.channels === "number" ? ` • Κανάλια: ${plan.tv.channels}` : null}
            {typeof plan.tv.channels === "object" && plan.tv.channels
              ? ` • Κανάλια: ${plan.tv.channels.total}${plan.tv.channels.hd ? ` (${plan.tv.channels.hd} HD)` : ""}`
              : null}
            {plan.tv.platforms?.length ? ` • Platforms: ${plan.tv.platforms.join(", ")}` : null}
          </div>
        ) : null}
      </CardBody>

      <CardFooter className="justify-end">
        <Button as={Link} href={providerWebsites[plan.provider.key]} target="_blank" rel="noopener noreferrer" size="sm" variant="flat">
          Ιστοσελίδα παρόχου
        </Button>
      </CardFooter>
    </Card>
  );
}

export function PlanCardMobile({plan, filters}: {plan: Plan; filters: Filters;}) {
  const color = providerColor[plan.provider.key];
  const variants = plan.prices.map(v => ({
    label: variantLabel(v.variant),
    monthly: euro(v.monthly),
    list: v.listPrice ? euro(v.listPrice) : null,
    voucher: v.voucherApplied === true,
  }));
  const hasTV = plan.bundleType === "Internet+TV" || plan.tv?.includesTV;
  const isDSL = /dsl/i.test(plan.technology);

  return (
    <Card className="border-default-200">
      {/* HEADER: logo + title */}
      <CardHeader className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <img
            src={providerLogo[plan.provider.key]}
            alt={`${plan.provider.name} logo`}
            className="h-8 w-8 shrink-0 rounded-md object-contain"
            loading="lazy"
          />
          <div className="space-y-1">
            <div className="font-medium leading-tight">{plan.displayName}</div>
            <div className="text-tiny text-foreground-500 leading-tight">
              {plan.provider.name}
            </div>
          </div>
        </div>
        <Chip color={color} variant="flat">{plan.provider.name}</Chip>
      </CardHeader>

      <Divider />

      <CardBody className="space-y-4">
        {/* SPEED PANEL */}
        <div className="rounded-xl border border-default-200 bg-content2 px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-baseline gap-3">
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-extrabold tracking-tight tabular-nums">{plan.downMbps}</span>
                <span className="text-small font-medium">Mbps ↓</span>
              </div>
              <span className="text-foreground-400">/</span>
              <div className="flex items-baseline gap-2">
                <span className="text-xl font-semibold tracking-tight tabular-nums">{plan.upMbps}</span>
                <span className="text-tiny font-medium">Mbps ↑</span>
              </div>
            </div>
            <Chip size="sm" variant="flat">{plan.technology}</Chip>
          </div>
          {isDSL && (
            <p className="mt-2 text-tiny text-warning-600">
              ⚠️ Σε δίκτυα DSL (ADSL/VDSL) οι πραγματικές ταχύτητες μπορεί να διαφέρουν από τις ονομαστικές.
            </p>
          )}
        </div>

        {/* PRICE / BUNDLE ROW */}
        <div className="flex items-end justify-between">
          <div className="text-tiny text-foreground-500">{plan.bundleType}</div>
          <div className="text-right">
            <div className="text-xl font-extrabold">{euro(plan.displayPrice)}</div>
            <div className="text-tiny text-foreground-500">/ μήνα</div>
          </div>
        </div>

        {/* FEATURES */}
        <div className="flex flex-wrap gap-2">
          {hasTV && <Chip size="sm" variant="flat">TV</Chip>}
          {plan.voice?.landlineUnlimited && <Chip size="sm" variant="flat">Απεριόριστα σταθερά</Chip>}
          {plan.voice?.mobileUnlimited && <Chip size="sm" variant="flat">Απεριόριστα κινητά</Chip>}
          {!!plan.voice?.mobileMinutes && <Chip size="sm" variant="flat">{plan.voice.mobileMinutes}′ κινητά</Chip>}
          {typeof plan.contractMonths === "number" && <Chip size="sm" variant="flat">{plan.contractMonths} μήνες</Chip>}
          {plan.perks?.router && <Chip size="sm" variant="flat">{plan.perks.router}</Chip>}
          {plan.perks?.tvBonus && <Chip size="sm" variant="flat">{"Δώρο: " + plan.perks.tvBonus}</Chip>}
          {plan.isStudentOffer && <Chip size="sm" color="secondary" variant="flat">{"🎓Φοιτητικό Πρόγραμμα"}</Chip>}
          {plan.fees?.activationFee != null && (
            <Chip size="sm" color={color} variant="flat">Τέλος ενεργοποίησης €{plan.fees.activationFee}</Chip>
          )}
        </div>

        {/* PRICE VARIANTS */}
        <div className="space-y-1">
          {variants.map((v, i) => (
            <div key={i} className="flex items-center justify-between text-small">
              <span className="text-foreground-500">
                {v.label}{(v.voucher && filters.hasGigabitVoucher) ? " (Τιμή με Gigabit Voucher)" : ""}
              </span>
              <span className="font-medium">
                {v.list && (v.voucher && filters.hasGigabitVoucher) ? <span className="">{v.list}</span> : <span className="">{v.monthly}</span>}
                {v.list && (v.voucher && filters.hasGigabitVoucher) ? <span className="ml-2 text-foreground-500 line-through">{v.monthly}</span> : null}
              </span>
            </div>
          ))}
        </div>

        {/* TV details (optional) */}
        {plan.tv?.package || plan.tv?.channels || plan.tv?.platforms?.length ? (
          <div className="text-tiny text-foreground-500">
            {plan.tv.package ? `Πακέτο: ${plan.tv.package}` : null}
            {typeof plan.tv.channels === "number" ? ` • Κανάλια: ${plan.tv.channels}` : null}
            {typeof plan.tv.channels === "object" && plan.tv.channels
              ? ` • Κανάλια: ${plan.tv.channels.total}${plan.tv.channels.hd ? ` (${plan.tv.channels.hd} HD)` : ""}`
              : null}
            {plan.tv.platforms?.length ? ` • Platforms: ${plan.tv.platforms.join(", ")}` : null}
          </div>
        ) : null}
      </CardBody>

      <CardFooter className="justify-end">
        <Button as={Link} href={providerWebsites[plan.provider.key]} target="_blank" rel="noopener noreferrer" size="sm" variant="flat">
          Ιστοσελίδα παρόχου
        </Button>
      </CardFooter>
    </Card>
  );
}