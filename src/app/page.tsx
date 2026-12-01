import {
  ArrowRight,
  Building2,
  Clock,
  CalendarCheck,
  CircleCheck,
  ClipboardCheck,
  ClipboardList,
  FileText,
  Gauge,
  Mail,
  MapPin,
  MessageCircle,
  Package,
  Phone,
  QrCode,
  ReceiptIndianRupee,
  RotateCcw,
  ShieldCheck,
  Tablet,
  Truck,
  Users,
  Wrench,
  Wallet,
} from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { EnquiryForm } from "@/components/landing/enquiry-form";
import { HeroVideo } from "@/components/landing/hero-video";
import { DashboardPreview } from "@/components/landing/dashboard-preview";
import { Pricing } from "@/components/landing/pricing";
import {
  BrowserFrame,
  CheckInMock,
  EstimateMock,
  FloatChip,
  GatePassMock,
  InventoryMock,
  InvoiceMock,
  PhoneFrame,
  RolesMock,
} from "@/components/landing/product-mocks";
import { enter, reveal } from "@/components/landing/reveal-props";
import { idx, Marquee, RollLabel, ShimmerText } from "@/components/landing/motion";
import { NAV, SiteHeader } from "@/components/landing/site-header";
import { buttonVariants } from "@/components/ui/button";
import { appLink, GST_RATE, isShown, site, whatsappLink } from "@/config/site";
import { cn } from "@/lib/utils";

/** Accent tones (globals.css), cycled across icon tiles. */
const TONES = ["tone-blue", "tone-purple", "tone-orange", "tone-green"] as const;
type Tone = (typeof TONES)[number];
const toneAt = (i: number) => TONES[i % TONES.length];

/** A tinted square holding an icon in its tone. */
function IconTile({ icon: Icon, tone }: { icon: React.ComponentType<{ className?: string }>; tone: Tone }) {
  return (
    <span className={cn(tone, "flex size-10 items-center justify-center rounded-control bg-(--tone-bg) text-(--tone-fg)")}>
      <Icon aria-hidden className="size-5" />
    </span>
  );
}

/** Who the hero headline speaks to, one at a time. The CSS cycle is timed for four. */
const ROLES = ["Garage Owner?", "Service Advisor?", "Workshop Manager?", "Multi-Branch Owner?"];

const FACTS = [
  { value: "7 stages", label: "Check-in to gate pass, one Job ID" },
  { value: "CGST · SGST · IGST", label: "GST invoices with UPI QR" },
  { value: "8 roles", label: "Each person sees only their work" },
  { value: "Phone · Tablet · Desk", label: "Built for the counter and the bay" },
];

/** Steps inside the Job Card, then the steps after it. Numbered 01 to 06 in that order. */
const JOB_CARD_STEPS = [
  { icon: ClipboardList, title: "Inspection", body: "Checklist findings become an estimate the customer approves or declines." },
  { icon: Wrench, title: "Repair", body: "Assigned to a technician and bay, with parts reserved from stock." },
  { icon: ClipboardCheck, title: "QC Check", body: "Pass, or send back for rework with a reason on record." },
];
const AFTER_JOB_CARD = [
  { icon: Wallet, title: "Payments", body: "GST invoice from the job card, paid in full, in parts or on Pay Later." },
  { icon: Truck, title: "Ready to Deliver", body: "Delivery checklist, customer OTP and a gate pass the guard scans." },
  { icon: CircleCheck, title: "Completed Jobs", body: "Closed jobs stay on the vehicle's history with the invoice and payments." },
];

type Step = (typeof JOB_CARD_STEPS)[number];

function JourneyStep({ step, n, className }: { step: Step; n: number; className?: string }) {
  return (
    // Phones: icon, title and number on one line with the text below. Wider: icon and number, then title, then text.
    <div
      className={cn(
        "grid h-full grid-cols-[auto_1fr_auto] content-start items-center gap-x-3 gap-y-2 bg-ui-bg-base p-4 transition-colors duration-[180ms] hover:bg-ui-bg-subtle sm:grid-cols-[1fr_auto] sm:gap-y-3 sm:p-5",
        className,
      )}
    >
      <span className="col-start-1 row-start-1">
        <IconTile icon={step.icon} tone={toneAt(n)} />
      </span>
      <span className="col-start-3 row-start-1 justify-self-end txt-compact-xsmall-plus txt-numeric text-ui-fg-muted sm:col-start-2">
        0{n + 1}
      </span>
      <h3 className="col-start-2 row-start-1 h3-core text-ui-fg-base sm:col-span-2 sm:col-start-1 sm:row-start-2">{step.title}</h3>
      <p className="col-span-3 row-start-2 txt-small text-ui-fg-subtle sm:col-span-2 sm:row-start-3">{step.body}</p>
    </div>
  );
}

const FEATURES = [
  { icon: CalendarCheck, title: "Check-In and Job IDs", body: "One Job ID follows the car through every stage, every print and every payment." },
  { icon: FileText, title: "Estimates With Versions", body: "Revise an estimate without losing the old one. The customer's decision is recorded." },
  { icon: Gauge, title: "Job Sheets", body: "Technicians open their own jobs on a tablet and update progress from the bay." },
  { icon: ClipboardCheck, title: "Quality Control", body: "A QC step before billing, with rework sent back to the same job sheet." },
  { icon: RotateCcw, title: "RWR Tracking", body: "Repairs the customer declined are kept, followed up and quoted again." },
  { icon: ReceiptIndianRupee, title: "GST Invoices", body: "CGST and SGST or IGST by place of supply, financial-year numbering, UPI QR." },
  { icon: Wallet, title: "Payments and Outstanding", body: "Part payments, Pay Later, receipts and an ageing view of who owes what." },
  { icon: Package, title: "Inventory", body: "Per-branch stock with a full ledger, reorder levels, suppliers and purchase orders." },
  { icon: QrCode, title: "Vehicle QR History", body: "A QR sticker on the car opens its service history for the customer." },
  { icon: Users, title: "Staff and Roles", body: "Eight ready-made roles with view, create, edit, delete and export rights." },
  { icon: Building2, title: "Branches", body: "Switch between branches. Owners see all of them, staff see their own." },
  { icon: ShieldCheck, title: "Activity Log", body: "Every change records who made it and when, for invoices, stock and jobs." },
];

const FAQ = [
  {
    q: "Does it work on a tablet in the workshop?",
    a: "Yes. Screens are designed for phones, tablets and desktops. Job sheet, QC and gate screens use larger controls for use in the bay.",
  },
  {
    q: "Can I bill with GST?",
    a: "Yes. Invoices apply CGST and SGST or IGST by place of supply, use financial-year numbering, and carry a UPI QR. A payment memo is available for non-GST sales.",
  },
  {
    q: "Can a technician see invoices or prices?",
    a: "Only if you allow it. Every role has its own rights per module, and technicians land straight on Job Sheets after signing in.",
  },
  {
    q: "We have more than one branch. Does stock stay separate?",
    a: "Yes. Stock is held per branch with its own ledger. The Business plan covers up to five branches; Enterprise has no limit.",
  },
  {
    q: "Can we try it before paying?",
    a: "Yes. The Free plan runs the full check-in to delivery loop for one branch, five staff (not counting the Garage Admin) and 30 vehicles a month.",
  },
];

/** A heading with one phrase in the brand gradient. `highlight` must appear in `title`. */
function Highlighted({ title, highlight }: { title: string; highlight?: string }) {
  const at = highlight ? title.lastIndexOf(highlight) : -1;
  if (!highlight || at < 0) return <>{title}</>;
  return (
    <>
      {title.slice(0, at)}
      <span className="text-gradient">{highlight}</span>
      {title.slice(at + highlight.length)}
    </>
  );
}

function SectionIntro({
  eyebrow,
  title,
  highlight,
  body,
  caption,
  center,
  tone,
  id,
}: {
  eyebrow: string;
  title: string;
  highlight?: string;
  body?: string;
  caption?: string;
  center?: boolean;
  tone?: Tone;
  id?: string;
}) {
  return (
    <div className={cn("flex max-w-2xl flex-col gap-4", center && "mx-auto items-center text-center")} {...reveal()}>
      <p className={cn("eyebrow", tone ? "text-(--tone-fg)" : "text-ui-fg-muted")}>{eyebrow}</p>
      <h2 id={id} className="rise-on-scroll display-lg text-balance text-ui-fg-base">
        <Highlighted title={title} highlight={highlight} />
      </h2>
      {body ? <p className="lead text-pretty text-ui-fg-subtle">{body}</p> : null}
      {caption ? <p className="caption-rule mt-2">{caption}</p> : null}
    </div>
  );
}

type Chip = { label: string; value: string; side: "left" | "right"; delay?: number };

/** One product area: copy on one side, its screen in a phone or browser frame on the other, on a band of its own. */
function FeatureRow({
  eyebrow,
  title,
  highlight,
  body,
  caption,
  points,
  mock,
  frame,
  chip,
  flip,
  tone,
}: {
  eyebrow: string;
  title: string;
  highlight: string;
  body: string;
  caption: string;
  points: string[];
  mock: React.ReactNode;
  frame: "phone" | "browser";
  chip?: Chip;
  flip?: boolean;
  tone: Tone;
}) {
  return (
    <div className={cn(tone, "hairline-t border-ui-border-base py-14 even:bg-ui-bg-subtle sm:py-20 lg:py-28")}>
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:gap-12 md:px-8 lg:grid-cols-2 lg:gap-20">
        <div className={cn("flex min-w-0 flex-col gap-6", flip && "lg:order-2")}>
          <SectionIntro eyebrow={eyebrow} title={title} highlight={highlight} body={body} caption={caption} tone={tone} />
          <ul data-stagger="" className="flex flex-col gap-3">
            {points.map((p, i) => (
              <li key={p} style={idx(i)} className="flex gap-3 txt-medium text-ui-fg-base">
                <ArrowRight aria-hidden className="mt-0.5 size-4 shrink-0 text-(--tone-fg)" />
                {p}
              </li>
            ))}
          </ul>
        </div>
        <div className={cn("relative flex min-w-0 justify-center py-4", flip && "lg:order-1")} {...reveal(150)}>
          <div aria-hidden className="tone-glow pointer-events-none absolute -inset-10" />
          <div className={cn("parallax relative", frame === "phone" ? "w-full max-w-[320px]" : "flex w-full justify-center")}>
            {frame === "phone" ? <PhoneFrame>{mock}</PhoneFrame> : <BrowserFrame address="garage.carvolf.com">{mock}</BrowserFrame>}
            {chip ? (
              <FloatChip
                label={chip.label}
                value={chip.value}
                delay={chip.delay}
                className={chip.side === "right" ? "top-16 -right-6 md:-right-16" : "bottom-6 -left-6 md:-left-16"}
              />
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <>
      <a
        href="#main"
        className="sr-only z-50 rounded-control bg-ui-bg-base px-4 py-2 focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <SiteHeader />

      <main id="main">
        {/* Hero: full-bleed garage footage under the floating nav */}
        <section id="top" className="relative isolate flex min-h-svh flex-col overflow-hidden">
          <div aria-hidden className="hero-panel absolute inset-0 -z-10">
            <HeroVideo />
            {/* Black scrim for the white hero text: measured above 4.5:1 on the brightest frame (README → Hero video → Readability). The foot fades into the page. */}
            <div className="absolute inset-0 bg-black/60" />
            <div className="absolute inset-x-0 bottom-0 h-2/5 bg-linear-to-b from-transparent to-ui-bg-base" />
          </div>

          <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col items-center justify-center gap-6 px-4 pt-28 pb-10 text-center sm:gap-7 sm:pt-32 sm:pb-12 md:px-8">
            <p className="glass inline-flex h-8 items-center rounded-full px-4 txt-compact-small-plus text-white/90" {...enter()}>
              <ShimmerText>For car service garages in India</ShimmerText>
            </p>
            {/* Below 400px the size follows the screen width so the longest role ("Multi-Branch Owner?") fits on one line. */}
            <h1 className="display-xl max-w-5xl text-balance text-white max-[400px]:text-[9.2vw]" {...enter(60)}>
              <span className="sr-only">
                Garage management software for garage owners, service advisors, workshop managers and multi-branch owners
              </span>
              <span aria-hidden className="flex flex-col items-center">
                <span>Are You a</span>
                <span className="rotate-words justify-items-center" style={{ "--n": ROLES.length } as React.CSSProperties}>
                  {ROLES.map((r, i) => (
                    <span key={r} style={idx(i)} className="text-gradient pb-1 whitespace-nowrap">
                      {r}
                    </span>
                  ))}
                </span>
              </span>
            </h1>
            <p className="lead max-w-2xl text-pretty text-white/80" {...enter(120)}>
              Run your garage from check-in to gate pass. Job cards, estimates, quality checks, GST invoices, parts
              stock and staff, in one system your front desk, workshop and accounts use together.
            </p>
            <div className="flex flex-col items-center gap-4" {...enter(180)}>
              <div className="flex flex-wrap justify-center gap-3">
                <a href="#contact" className={buttonVariants({ size: "large" })}>
                  <RollLabel>Book a Demo</RollLabel>
                </a>
                <a href="#pricing" className={cn(buttonVariants({ variant: "secondary", size: "large" }), "glass text-white hover:bg-white/10")}>
                  <RollLabel>See Pricing</RollLabel>
                </a>
              </div>
              <p className="flex flex-wrap justify-center gap-x-4 gap-y-1 txt-compact-small text-white/70">
                <span>Free plan to start</span>
                <span aria-hidden>·</span>
                <span>No card needed</span>
                <span aria-hidden>·</span>
                <span>Nothing to install</span>
              </p>
            </div>

            <dl
              aria-label="At a glance"
              className="glass mt-6 grid w-full max-w-5xl grid-cols-2 overflow-hidden rounded-[20px] text-left lg:grid-cols-4"
              {...enter(240)}
            >
              {FACTS.map((f, i) => (
                <div
                  key={f.value}
                  className={cn(
                    "flex flex-col gap-1 p-5 sm:p-6",
                    i % 2 === 1 && "border-l border-white/10",
                    i >= 2 && "border-t border-white/10 lg:border-t-0",
                    i === 2 && "lg:border-l",
                  )}
                >
                  <dt className="txt-compact-small text-white/65">{f.label}</dt>
                  <dd className="order-first text-lg font-semibold text-white sm:text-xl">{f.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Overview: the owner's dashboard in a window */}
        <section aria-labelledby="overview-title" className="mx-auto flex max-w-7xl flex-col gap-10 px-4 pt-12 pb-20 sm:gap-12 sm:pt-16 sm:pb-24 md:px-8">
          <SectionIntro
            center
            id="overview-title"
            eyebrow="Overview"
            title="Your Whole Garage on One Screen"
            highlight="One Screen"
            body="Owners sign in to the Overview: vehicles in the workshop, jobs by stage, revenue and pending payments for the branch they pick."
          />
          <div className="relative" {...reveal(100)}>
            <div aria-hidden className="tone-blue tone-glow pointer-events-none absolute -inset-x-10 -inset-y-16" />
            {/* On phones the desktop dashboard stacks very tall: show its top part and fade out the rest. */}
            <div className="relative max-h-[560px] overflow-hidden [mask-image:linear-gradient(to_bottom,black_75%,transparent)] md:max-h-none md:overflow-visible md:[mask-image:none]">
              <DashboardPreview />
            </div>
          </div>
          <div {...reveal(100)}>
            <Marquee
              label="Modules included"
              items={FEATURES.map((f) => (
                <span
                  key={f.title}
                  className="flex h-10 items-center gap-2 rounded-full hairline border-ui-border-base bg-ui-bg-subtle px-4 txt-compact-medium-plus whitespace-nowrap text-ui-fg-subtle"
                >
                  <f.icon aria-hidden className="size-4 text-ui-fg-icon" />
                  {f.title}
                </span>
              ))}
            />
          </div>
        </section>

        {/* Service journey */}
        <section id="workflow" className="mx-auto flex max-w-7xl flex-col gap-10 px-4 pb-16 sm:gap-12 sm:pb-28 md:px-8">
          <SectionIntro
            center
            eyebrow="How It Works"
            title="One Job ID, Six Steps"
            highlight="Six Steps"
            body="A Job Card opens at check-in and carries the car through inspection, repair and the quality check. Paid jobs are released at the gate, with nothing typed twice."
          />
          <div className="relative" {...reveal(100)}>
          <div aria-hidden className="progress-line absolute inset-x-0 top-0 z-10 h-0.5 rounded-card bg-ui-bg-interactive" />
          <ol data-stagger="inner" className="grid gap-px overflow-hidden rounded-card hairline border-ui-border-base bg-ui-border-base sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            <li style={idx(0)} className="tone-blue flex flex-col bg-(--tone-bg) sm:col-span-2 lg:col-span-3">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-5 py-3">
                <h3 className="h3-core text-(--tone-fg)">Job Card</h3>
                <p className="txt-compact-small text-(--tone-fg)">Opened at check-in with the Job ID</p>
              </div>
              <ol className="grid flex-1 gap-px bg-(--tone-border) pt-px sm:grid-cols-3">
                {JOB_CARD_STEPS.map((s, i) => (
                  <li key={s.title}>
                    <JourneyStep step={s} n={i} />
                  </li>
                ))}
              </ol>
            </li>
            {AFTER_JOB_CARD.map((s, i) => (
              <li key={s.title} style={idx(i + 1)} className={cn(i === AFTER_JOB_CARD.length - 1 && "sm:col-span-2 lg:col-span-1")}>
                <JourneyStep step={s} n={JOB_CARD_STEPS.length + i} />
              </li>
            ))}
          </ol>
          </div>
        </section>

        {/* Feature rows, each on its own band */}
        <section id="features" aria-label="Features">
          <FeatureRow
            tone="tone-blue"
            frame="phone"
            eyebrow="Front Desk"
            title="Check In a Car in Under a Minute"
            highlight="Under a Minute"
            body="Search the customer by mobile number or registration. Their vehicles, past visits and pending repairs come up with them."
            caption="At the counter, on a phone or tablet"
            points={[
              "Odometer, fuel level, belongings and complaints captured at the counter",
              "Inspection checklist findings carry into the estimate",
              "The customer approves or declines each estimate version, and declined work is kept for follow-up",
            ]}
            mock={<CheckInMock />}
            chip={{ label: "Pending repairs", value: "2 from last visit", side: "right" }}
          />
          <FeatureRow
            flip
            tone="tone-orange"
            frame="browser"
            eyebrow="Workshop"
            title="Estimates That Turn Into Work"
            highlight="Into Work"
            body="An approved estimate becomes a job sheet with its parts reserved. Shortages raise a purchase order from the same screen."
            caption="Versioned estimates"
            points={[
              "Assign technicians and bays, and see what each bay is working on",
              "Parts issued to a job leave stock through the ledger, never by hand",
              "Quality control before billing, with rework recorded against the job",
            ]}
            mock={<EstimateMock />}
            chip={{ label: "Parts reserved", value: "3 of 3 in stock", side: "left", delay: 1.5 }}
          />
          <FeatureRow
            tone="tone-green"
            frame="browser"
            eyebrow="Accounts"
            title="GST Billing That Matches the Job"
            highlight="Matches the Job"
            body="The invoice is built from the job sheet, so nothing done in the bay is missed on the bill."
            caption="CGST · SGST · IGST with UPI QR"
            points={[
              "CGST and SGST or IGST by place of supply, with HSN and SAC codes",
              "Financial-year invoice numbers with no gaps, and void and reissue with a reason",
              "UPI QR on every invoice, part payments, Pay Later and outstanding ageing",
            ]}
            mock={<InvoiceMock />}
            chip={{ label: "Outstanding over 30 days", value: "₹18,400", side: "right", delay: 0.8 }}
          />
          <FeatureRow
            flip
            tone="tone-purple"
            frame="browser"
            eyebrow="Store"
            title="Know What Is on the Shelf"
            highlight="on the Shelf"
            body="Stock is kept per branch with a ledger for every movement: received, reserved, issued or adjusted."
            caption="Per-branch stock ledger"
            points={[
              "Reorder levels per part, with low and out-of-stock lists",
              "Purchase orders to suppliers with partial receipt",
              "Counter sales billed from the same stock",
            ]}
            mock={<InventoryMock />}
            chip={{ label: "Below reorder level", value: "3 parts", side: "left", delay: 2.2 }}
          />
          <FeatureRow
            tone="tone-blue"
            frame="phone"
            eyebrow="Delivery"
            title="Release Only What Is Paid For"
            highlight="Paid For"
            body="The gate pass is issued after the delivery checklist and the customer's OTP. The guard scans it before the car leaves."
            caption="Gate view on any phone"
            points={[
              "Delivery checklist so nothing is handed over without a check",
              "One-time code from the customer confirms the handover",
              "Gate view for the security desk on any phone",
            ]}
            mock={<GatePassMock />}
            chip={{ label: "Released at the gate", value: "4:12 PM", side: "left", delay: 1.1 }}
          />
          <FeatureRow
            flip
            tone="tone-orange"
            frame="phone"
            eyebrow="Team"
            title="The Right Screen for Every Person"
            highlight="Every Person"
            body="Each role opens on its own work. Technicians start on Job Sheets, accountants on invoices, owners on the Overview."
            caption="Eight editable role templates"
            points={[
              "Eight role templates you can edit per garage",
              "View, create, edit, delete and export rights for each module",
              "Staff without a login, such as drivers and helpers, can still be assigned work",
            ]}
            mock={<RolesMock />}
            chip={{ label: "Signed in on", value: "Workshop tablet", side: "right", delay: 1.6 }}
          />
        </section>

        {/* All modules */}
        <section aria-labelledby="modules-title" className="hairline-t border-ui-border-base py-16 sm:py-24">
          <div className="mx-auto flex max-w-7xl flex-col gap-12 px-4 md:px-8">
            <div className="flex max-w-2xl flex-col gap-4" {...reveal()}>
              <p className="eyebrow text-ui-fg-muted">Everything Included</p>
              <h2 id="modules-title" className="rise-on-scroll display-lg text-balance text-ui-fg-base">
                Built Around <span className="text-gradient">How a Garage Works</span>
              </h2>
            </div>
            <ul className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
              {FEATURES.map((f, i) => (
                <li
                  key={f.title}
                  className="lift flex gap-4 rounded-[16px] hairline border-ui-border-base bg-ui-bg-subtle p-4 sm:flex-col sm:gap-3 sm:p-6"
                  {...reveal((i % 3) * 80)}
                >
                  <span className="shrink-0">
                    <IconTile icon={f.icon} tone={toneAt(i)} />
                  </span>
                  <div className="flex flex-col gap-1 sm:gap-3">
                    <h3 className="h3-core text-ui-fg-base">{f.title}</h3>
                    <p className="txt-small text-ui-fg-subtle">{f.body}</p>
                  </div>
                </li>
              ))}
            </ul>
            <p className="flex items-center gap-2 txt-compact-small text-ui-fg-subtle" {...reveal()}>
              <Tablet aria-hidden className="size-4 text-ui-fg-icon" />
              Works in the browser on phones, tablets and computers. Nothing to install.
            </p>
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="mx-auto flex max-w-7xl flex-col gap-10 px-4 py-16 sm:gap-12 sm:py-28 md:px-8">
          <SectionIntro
            center
            eyebrow="Pricing"
            title="Plans for One Bay or Many Branches"
            highlight="Many Branches"
            body="Every plan includes the full service loop from check-in to delivery. Upgrade when you add staff, branches or modules."
          />
          <Pricing />
          <p className="text-center txt-compact-small text-ui-fg-muted">Prices per garage, including {GST_RATE}% GST.</p>
        </section>

        {/* FAQ */}
        <section id="faq" className="mx-auto grid max-w-7xl gap-8 px-4 pb-16 sm:gap-10 sm:pb-28 md:px-8 lg:grid-cols-[1fr_1.6fr] lg:gap-20">
          <SectionIntro eyebrow="FAQ" title="Questions Garages Ask" highlight="Garages Ask" />
          <div className="rounded-card hairline border-ui-border-base" {...reveal(100)}>
            {FAQ.map((f) => (
              <details key={f.q} className="smooth group hairline-b border-ui-border-base last:border-b-0">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 txt-compact-large-plus text-ui-fg-base [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <span
                    aria-hidden
                    className="relative size-4 shrink-0 before:absolute before:inset-x-0 before:top-1/2 before:h-[1.5px] before:-translate-y-1/2 before:bg-ui-fg-subtle after:absolute after:inset-y-0 after:left-1/2 after:w-[1.5px] after:-translate-x-1/2 after:bg-ui-fg-subtle after:transition-transform after:duration-[180ms] group-open:after:scale-y-0"
                  />
                </summary>
                <p className="max-w-2xl px-5 pb-5 txt-medium text-ui-fg-subtle">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Call to action */}
        <section className="px-3 pb-16 sm:px-5 sm:pb-24">
          <div className="scale-in relative isolate mx-auto flex max-w-7xl flex-col items-center gap-6 overflow-hidden rounded-[24px] hairline border-ui-border-base bg-(--gh-grey-900) px-5 py-12 text-center sm:px-6 sm:py-20" {...reveal()}>
            <div aria-hidden className="tone-blue tone-glow absolute inset-0 -z-10" />
            <Logo variant="light" className="w-36" />
            <h2 className="display-lg max-w-3xl text-balance text-ui-fg-on-color">
              See Your Own Garage Running <span className="text-gradient">on CarVolf</span>
            </h2>
            <p className="lead max-w-xl text-ui-sidebar-fg">
              A 30-minute walkthrough with your services and vehicle mix, from check-in to the gate pass.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <a href="#contact" className={buttonVariants({ size: "large", variant: "secondary" })}>
                <RollLabel>Book a Demo</RollLabel>
              </a>
              {isShown(site.whatsapp) ? (
                <a
                  href={whatsappLink("Hi, I'd like to know more about CarVolf Garage.")}
                  className={cn(
                    buttonVariants({ size: "large", variant: "secondary" }),
                    "border-ui-sidebar-divider bg-transparent text-ui-sidebar-fg-strong hover:bg-ui-sidebar-hover",
                  )}
                >
                  <MessageCircle aria-hidden />
                  Message on WhatsApp
                </a>
              ) : null}
            </div>
          </div>
        </section>

        {/* Contact: enquiry form and business details */}
        <section id="contact" className="mx-auto grid max-w-7xl items-start gap-8 px-4 pb-16 sm:gap-10 sm:pb-24 md:px-8 lg:grid-cols-[1fr_1.5fr] lg:gap-20">
          <div className="flex flex-col gap-8 lg:sticky lg:top-24">
            <SectionIntro
              eyebrow="Contact"
              title="Talk to Us"
              highlight="Us"
              body="Questions about plans, setup or moving your records from another system. Send your details and we will set up a demo."
            />
            <dl className="flex flex-col rounded-card hairline border-ui-border-base" {...reveal(100)}>
              {[
                { icon: Mail, label: "Email", value: site.email, href: isShown(site.email) ? `mailto:${site.email}` : undefined },
                { icon: Phone, label: "Phone", value: site.phone, href: isShown(site.phone) ? `tel:${site.phone.replace(/\s/g, "")}` : undefined },
                { icon: MessageCircle, label: "WhatsApp", value: site.whatsapp && `+${site.whatsapp}`, href: isShown(site.whatsapp) ? whatsappLink("Hi") : undefined },
                { icon: MapPin, label: "Office", value: site.address },
                { icon: Clock, label: "Hours", value: site.hours },
              ]
                .filter((c) => c.value !== "")
                .map((c) => (
                <div key={c.label} className="flex items-start gap-3 hairline-b border-ui-border-base px-5 py-4 last:border-b-0">
                  <c.icon aria-hidden className="mt-0.5 size-5 shrink-0 text-ui-fg-icon" />
                  <div className="flex min-w-0 flex-col">
                    <dt className="txt-compact-xsmall text-ui-fg-muted">{c.label}</dt>
                    <dd className="txt-compact-medium-plus break-words text-ui-fg-base">
                      {c.href ? (
                        <a href={c.href} className="text-ui-fg-interactive underline-offset-4 hover:underline">
                          {c.value}
                        </a>
                      ) : (
                        c.value
                      )}
                    </dd>
                  </div>
                </div>
              ))}
            </dl>
          </div>
          <div {...reveal(150)}>
            <EnquiryForm />
          </div>
        </section>
      </main>

      <footer className="bg-(--gh-grey-900) text-ui-fg-on-color">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-12 md:flex-row md:items-start md:justify-between md:px-8">
          <div className="flex max-w-sm flex-col gap-3">
            <Logo variant="light" className="w-32" />
            <p className="txt-small">{site.tagline}.</p>
          </div>
          <nav aria-label="Footer">
            <ul className="grid grid-cols-2 gap-x-10 sm:grid-cols-3 sm:gap-y-2">
              {NAV.map((n) => (
                <li key={n.href}>
                  <a href={n.href} className="inline-flex min-h-11 items-center txt-compact-small underline-offset-4 hover:underline sm:min-h-0">
                    {n.label}
                  </a>
                </li>
              ))}
              <li>
                <a href={appLink()} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center txt-compact-small underline-offset-4 hover:underline sm:min-h-0">
                  Garage Login<span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            </ul>
          </nav>
        </div>
        <div className="border-t border-white/25">
          <div className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-5 txt-compact-xsmall sm:flex-row sm:justify-between md:px-8">
            <p>
              © {new Date().getFullYear()} {site.company || site.name}
            </p>
            {site.gstin ? <p>GSTIN {site.gstin}</p> : null}
          </div>
        </div>
      </footer>
    </>
  );
}
