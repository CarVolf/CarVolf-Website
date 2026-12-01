"use client";

import { Check } from "lucide-react";
import { useState } from "react";
import { useCountUp } from "@/components/landing/count-up";
import { idx, RollLabel } from "@/components/landing/motion";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { GST_RATE, plans, YEARLY_DISCOUNT } from "@/config/site";
import { cn } from "@/lib/utils";

type Billing = "monthly" | "yearly";

const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

/** The figure counts to the new price when the billing period switches (AutomatePro). */
function PlanPrice({ price }: { price: number }) {
  const shown = useCountUp(price, { duration: 450 });
  return <span className="display-md txt-numeric text-ui-fg-base">{inr.format(Math.round(shown))}</span>;
}

export function Pricing() {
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
                "flex h-9 items-center gap-2 rounded-inner px-4 txt-compact-medium-plus transition-colors duration-[120ms] ease-standard",
                selected ? "hairline border-ui-border-base bg-ui-bg-base text-ui-fg-base" : "text-ui-fg-subtle hover:text-ui-fg-base",
              )}
            >
              {label}
              {value === "yearly" ? <span className="txt-compact-xsmall text-ui-fg-muted">Save {YEARLY_DISCOUNT}%</span> : null}
            </button>
          );
        })}
      </div>

      <ul className="grid w-full gap-4 md:grid-cols-2 xl:grid-cols-4">
        {plans.map((plan, i) => {
          const price = billing === "monthly" ? plan.monthly : plan.yearly;
          const popular = "popular" in plan && plan.popular;
          return (
            <li
              key={plan.code}
              data-reveal=""
              style={{ "--reveal-delay": `${i * 80}ms` } as React.CSSProperties}
              className={cn(
                "lift flex flex-col gap-6 rounded-card hairline bg-ui-bg-base p-6",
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
                {price ? <p className="txt-compact-xsmall text-ui-fg-muted">Includes {GST_RATE}% GST</p> : null}
              </div>

              <a
                href={`?plan=${plan.code}#contact`}
                className={cn(buttonVariants({ variant: popular ? "primary" : "secondary" }), "w-full")}
              >
                <RollLabel>
                  {plan.code === "free" ? "Start Free" : plan.code === "enterprise" ? "Talk to Sales" : `Choose ${plan.name}`}
                </RollLabel>
              </a>

              <div className="flex flex-col gap-3 hairline-t border-ui-border-base pt-5">
                <ul className="flex flex-wrap gap-1.5">
                  {plan.limits.map((l) => (
                    <li key={l}>
                      <Badge>{l}</Badge>
                    </li>
                  ))}
                </ul>
                <ul data-stagger="" className="flex flex-col gap-2">
                  {plan.includes.map((f, j) => (
                    <li key={f} style={idx(j)} className="flex gap-2.5 txt-compact-small text-ui-fg-base">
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
