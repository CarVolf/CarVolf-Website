"use client";

import { Check } from "lucide-react";
import { useState } from "react";
import { useCountUp } from "@/components/landing/count-up";
import { idx, RollLabel } from "@/components/landing/motion";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { yearlyOf, type SiteContent } from "@/content/schema";
import { cn } from "@/lib/utils";

type Billing = "monthly" | "yearly";

const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

/** The figure counts to the new price when the billing period switches (AutomatePro). */
function PlanPrice({ price }: { price: number }) {
  const shown = useCountUp(price, { duration: 450 });
  return <span className="display-md txt-numeric text-ui-fg-base">{inr.format(Math.round(shown))}</span>;
}

export function Pricing({ pricing }: { pricing: SiteContent["pricing"] }) {
  const { plans, gstRate, yearlyDiscount } = pricing;
  const [billing, setBilling] = useState<Billing>("monthly");

  return (
    <div className="flex flex-col items-center gap-10">
      {/* Segmented control, as in the dashboard: bg-component track, white pill on the active item. */}
      <div role="radiogroup" aria-label="Billing period" className="inline-flex gap-1 rounded-control-lg bg-ui-bg-component p-1">
        {(
          [
            ["monthly", "Monthly"],
            ["yearly", "Yearly"],
          ] as const
        ).map(([value, label]) => {
          const selected = billing === value;
          return (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => setBilling(value)}
              className={cn(
                "flex h-11 items-center gap-2 rounded-inner px-4 sm:h-9 txt-compact-medium-plus transition-colors duration-[120ms] ease-standard",
                selected ? "hairline border-ui-border-base bg-ui-bg-base text-ui-fg-base" : "text-ui-fg-subtle hover:text-ui-fg-base",
              )}
            >
              {label}
              {value === "yearly" && yearlyDiscount > 0 ? <span className="txt-compact-xsmall text-ui-fg-muted">Save {yearlyDiscount}%</span> : null}
            </button>
          );
        })}
      </div>

      {/* Phones: one plan at a time, swiped sideways with the next one peeking in. Tablet and up: a grid. */}
      <p className="-mb-6 txt-compact-small text-ui-fg-muted md:hidden">Swipe to compare plans</p>
      <ul
        aria-label="Plans"
        className="snap-row -mx-4 flex w-[calc(100%+2rem)] snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-2 md:mx-0 md:grid md:w-full md:snap-none md:grid-cols-2 md:gap-4 md:overflow-visible md:px-0 md:pb-0 xl:grid-cols-4"
      >
        {plans.map((plan, i) => {
          const price = billing === "monthly" ? plan.monthly : yearlyOf(plan.monthly, yearlyDiscount);
          const popular = plan.popular;
          return (
            <li
              key={plan.code}
              data-reveal=""
              style={{ "--reveal-delay": `${i * 80}ms` } as React.CSSProperties}
              className={cn(
                "lift flex w-[84%] max-w-80 shrink-0 snap-start flex-col gap-6 rounded-card hairline bg-ui-bg-base p-5 sm:p-6 md:w-auto md:max-w-none",
                popular ? "border-ui-border-interactive" : "border-ui-border-base",
              )}
            >
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="h2-core text-ui-fg-base">{plan.name}</h3>
                  {popular ? <Badge color="blue">Most Chosen</Badge> : null}
                </div>
                <p className="txt-small text-ui-fg-subtle">{plan.blurb}</p>
              </div>

              <div className="min-h-20">
                {price === null ? (
                  <p className="display-md text-ui-fg-base">Custom</p>
                ) : (
                  <p className="flex flex-wrap items-baseline gap-x-1">
                    <PlanPrice price={price} />
                    <span className="txt-compact-small text-ui-fg-muted">/ month</span>
                  </p>
                )}
                <p className="txt-compact-xsmall txt-numeric text-ui-fg-muted">
                  {price === null
                    ? "Priced for your network"
                    : price === 0
                      ? "No card needed"
                      : billing === "yearly"
                        ? `Billed yearly, ${inr.format(price * 12)}`
                        : "Billed monthly"}
                </p>
                {price ? <p className="txt-compact-xsmall text-ui-fg-muted">Includes {gstRate}% GST</p> : null}
              </div>

              <a
                href={`?plan=${plan.code}#contact`}
                className={cn(buttonVariants({ variant: popular ? "primary" : "secondary" }), "w-full")}
              >
                <RollLabel>
                  {plan.cta}
                </RollLabel>
              </a>

              <div className="flex flex-col gap-3 hairline-t border-ui-border-base pt-5">
                <ul className="flex flex-wrap gap-1.5">
                  {plan.limits.map((l, j) => (
                    <li key={j}>
                      <Badge>{l}</Badge>
                    </li>
                  ))}
                </ul>
                <ul data-stagger="" className="flex flex-col gap-2">
                  {plan.includes.map((f, j) => (
                    <li key={j} style={idx(j)} className="flex gap-2.5 txt-compact-small text-ui-fg-base">
                      <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-ui-fg-interactive" strokeWidth={2} />
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
