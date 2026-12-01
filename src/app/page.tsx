import {
  ArrowRight,
  Building2,
  Clock,
  CalendarCheck,
  Check,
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
import { FeatureTabs } from "@/components/landing/feature-tabs";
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

/** Accent tones (globals.css), one per feature band. */
type Tone = "tone-blue" | "tone-purple" | "tone-orange" | "tone-green";

/** Who the hero headline speaks to, one at a time. The CSS cycle is timed for four. */
const ROLES = ["Garage Owner?", "Service Advisor?", "Workshop Manager?", "Multi-Branch Owner?"];

const FACTS = [
  { value: "7 stages", label: "Check-in to gate pass, one Job ID" },
  { value: "CGST · SGST · IGST", label: "GST invoices with UPI QR" },
  { value: "8 roles", label: "Each person sees only their work" },
  { value: "Phone · Tablet · Desk", label: "Built for the counter and the bay" },
];

/** The service journey, numbered 1 to 6. The first three happen inside the Job Card opened at check-in. */
const JOURNEY = [
  { icon: ClipboardList, title: "Inspection", body: "Checklist findings become an estimate the customer approves or declines.", inCard: true },
  { icon: Wrench, title: "Repair", body: "Assigned to a technician and bay, with parts reserved from stock.", inCard: true },
  { icon: ClipboardCheck, title: "QC Check", body: "Pass, or send back for rework with a reason on record.", inCard: true },
  { icon: Wallet, title: "Payments", body: "GST invoice from the job card, paid in full, in parts or on Pay Later." },
  { icon: Truck, title: "Ready to Deliver", body: "Delivery checklist, customer OTP and a gate pass the guard scans." },
  { icon: CircleCheck, title: "Completed Jobs", body: "Closed jobs stay on the vehicle's history with the invoice and payments." },
];

/** Feature bands, in page order; the sticky tabs link to them. */
const FEATURE_TABS = [
  { id: "feature-front-desk", label: "Front Desk" },
  { id: "feature-workshop", label: "Workshop" },
  { id: "feature-accounts", label: "Accounts" },
  { id: "feature-store", label: "Store" },
  { id: "feature-delivery", label: "Delivery" },
  { id: "feature-team", label: "Team" },
] as const;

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
/** A stock photo in public/media/photos (sources: README → Photos), at 1200 and 640 px wide, 4:3. */
type Photo = { name: string; alt: string };

/** One product area on a band of its own: copy on one side; on the other, a photo of that part of the
 *  garage with the matching screen, in a phone or browser frame, overlapping its lower edge. A glass chip
 *  with one detail floats on the photo's top corner. */
function FeatureRow({
  id,
  eyebrow,
  title,
  highlight,
  body,
  caption,
  points,
  photo,
  mock,
  frame,
  chip,
  flip,
  tone,
}: {
  id: string;
  eyebrow: string;
  title: string;
  highlight: string;
  body: string;
  caption: string;
  points: string[];
  photo: Photo;
  mock: React.ReactNode;
  frame: "phone" | "browser";
  chip?: Chip;
  flip?: boolean;
  tone: Tone;
}) {
  return (
    <div id={id} className={cn(tone, "scroll-mt-16 hairline-t border-ui-border-base py-14 even:bg-ui-bg-subtle sm:py-20 lg:py-28")}>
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
        <div className={cn("relative min-w-0", flip && "lg:order-1")} {...reveal(150)}>
          <div className="relative aspect-[4/3] overflow-hidden rounded-[24px] hairline border-ui-border-base">
            {/* Plain <img>: the static export serves files as they are, so the sizes come from srcSet. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`/media/photos/${photo.name}-1200.jpg`}
              srcSet={`/media/photos/${photo.name}-640.jpg 640w, /media/photos/${photo.name}-1200.jpg 1200w`}
              sizes="(min-width: 1280px) 560px, (min-width: 1024px) 44vw, calc(100vw - 2rem)"
              width={1200}
              height={900}
              loading="lazy"
              decoding="async"
              alt={photo.alt}
              className="size-full object-cover"
            />
            {/* Darkens the lower part where the screen overlaps, so the frame's edge stays clear. */}
            <div aria-hidden className="absolute inset-0 bg-linear-to-t from-black/70 via-black/15 to-transparent" />
            {chip ? (
              <FloatChip
                label={chip.label}
                value={chip.value}
                delay={chip.delay}
                className={chip.side === "right" ? "top-5 right-5" : "top-5 left-5"}
              />
            ) : null}
          </div>
          <div className={cn("parallax relative flex justify-center px-4 sm:px-8", frame === "phone" ? "-mt-[34%]" : "-mt-[22%]")}>
            <div className={cn("relative", frame === "phone" ? "w-full max-w-[280px]" : "flex w-full justify-center")}>
              {frame === "phone" ? <PhoneFrame>{mock}</PhoneFrame> : <BrowserFrame address="garage.carvolf.com">{mock}</BrowserFrame>}
            </div>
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
          {/* A numbered timeline: down the page on phones, across it from lg. Steps 1 to 3 sit inside the Job Card. */}
          <div className="tone-blue" {...reveal(100)}>
            <div aria-hidden className="mb-6 hidden grid-cols-6 gap-6 lg:grid">
              <p className="col-span-3 flex items-center gap-3 txt-compact-small-plus text-(--tone-fg)">
                <span className="h-px flex-1 bg-(--tone-border)" />
                Inside the Job Card, opened at check-in
                <span className="h-px flex-1 bg-(--tone-border)" />
              </p>
            </div>
            <ol data-stagger="" className="grid lg:grid-cols-6 lg:gap-6">
              {JOURNEY.map((s, i) => (
                <li
                  key={s.title}
                  style={idx(i)}
                  className={cn(
                    "relative grid grid-cols-[2.5rem_1fr] gap-x-4 pb-8 last:pb-0 lg:flex lg:flex-col lg:gap-4 lg:pb-0",
                    // Connector to the next step: down on phones, across from lg.
                    "before:absolute before:top-11 before:bottom-1 before:left-5 before:w-px before:bg-ui-border-strong last:before:hidden",
                    "lg:before:top-5 lg:before:right-[-1.25rem] lg:before:bottom-auto lg:before:left-12 lg:before:h-px lg:before:w-auto",
                  )}
                >
                  <span
                    className={cn(
                      "relative flex size-10 items-center justify-center rounded-full hairline txt-compact-medium-plus txt-numeric",
                      s.inCard ? "border-(--tone-border) bg-(--tone-bg) text-(--tone-fg)" : "border-ui-border-strong bg-ui-bg-subtle text-ui-fg-base",
                    )}
                  >
                    {i + 1}
                  </span>
                  <div className="flex flex-col gap-1.5 pt-2 lg:pt-0">
                    <h3 className="flex items-center gap-2 h3-core text-ui-fg-base">
                      <s.icon aria-hidden className="size-4 shrink-0 text-ui-fg-icon" />
                      {s.title}
                    </h3>
                    {s.inCard ? <p className="txt-compact-xsmall text-(--tone-fg) lg:hidden">Inside the Job Card</p> : null}
                    <p className="txt-small text-ui-fg-subtle">{s.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Feature rows, each on its own band */}
        <section id="features" aria-label="Features" className="pt-2">
          <FeatureTabs tabs={FEATURE_TABS} />
          <FeatureRow
            tone="tone-blue"
            frame="phone"
            id="feature-front-desk"
            photo={{ name: "front-desk", alt: "Technician checking the engine of a car with its bonnet open in a bright service bay" }}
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
            id="feature-workshop"
            photo={{ name: "workshop", alt: "Mechanic with a work light inspecting the underside of a car raised on a lift" }}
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
            id="feature-accounts"
            photo={{ name: "accounts", alt: "Busy workshop with several cars raised on lifts under bright ceiling lights" }}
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
            id="feature-store"
            photo={{ name: "store", alt: "Gloved hands pouring engine oil from a can into an engine" }}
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
            id="feature-delivery"
            photo={{ name: "delivery", alt: "Polished purple car with its bonnet open in a garage bay beside a lift" }}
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
            id="feature-team"
            photo={{ name: "team", alt: "Mechanic tightening a part under a car with a spanner" }}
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

        {/* All modules: a compact checklist (the feature bands above already explain each one) */}
        <section aria-labelledby="modules-title" className="hairline-t border-ui-border-base py-16 sm:py-20">
          <div className="mx-auto grid max-w-7xl gap-8 px-4 md:px-8 lg:grid-cols-[1fr_2fr] lg:gap-16">
            <div className="flex flex-col gap-4" {...reveal()}>
              <p className="eyebrow text-ui-fg-muted">Everything Included</p>
              <h2 id="modules-title" className="rise-on-scroll display-lg text-balance text-ui-fg-base">
                Built Around <span className="text-gradient">How a Garage Works</span>
              </h2>
              <p className="flex items-center gap-2 txt-compact-small text-ui-fg-subtle">
                <Tablet aria-hidden className="size-4 shrink-0 text-ui-fg-icon" />
                Works in the browser on phones, tablets and computers. Nothing to install.
              </p>
            </div>
            <ul className="grid content-start gap-x-8 sm:grid-cols-2 xl:grid-cols-3" {...reveal(100)}>
              {FEATURES.map((f) => (
                <li key={f.title} className="flex items-center gap-3 hairline-b border-ui-border-base py-3 txt-compact-medium text-ui-fg-base">
                  <Check aria-hidden className="size-4 shrink-0 text-ui-fg-interactive" strokeWidth={2} />
                  {f.title}
                </li>
              ))}
            </ul>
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
            {/* Decorative garage photo behind the panel. The 70% black wash, measured on the brightest 1% of the photo behind the text, leaves the white heading at 9.3:1 and the grey lead at 5.7:1. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              aria-hidden
              alt=""
              src="/media/photos/cta-1600.jpg"
              srcSet="/media/photos/cta-800.jpg 800w, /media/photos/cta-1600.jpg 1600w"
              sizes="(min-width: 1280px) 1280px, 100vw"
              width={1600}
              height={1065}
              loading="lazy"
              decoding="async"
              className="absolute inset-0 -z-20 size-full object-cover"
            />
            <div aria-hidden className="absolute inset-0 -z-10 bg-black/70" />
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
