import {
  Bell,
  Building2,
  Car,
  ChevronDown,
  Download,
  FileText,
  LayoutGrid,
  Package,
  ReceiptIndianRupee,
  RotateCcw,
  Settings,
  ShoppingCart,
  Store,
  UsersRound,
  Wrench,
} from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { CountUp } from "@/components/landing/count-up";
import { idx } from "@/components/landing/motion";

/*
 * A static rendering of the dashboard's Overview screen (CarVolf app, /overview), drawn with
 * the same tokens so the site shows the real product. Layout follows the live page; figures
 * are the demo garage's. All values are sample data.
 */

const NAV_GROUPS = [
  { label: "Operations", items: [{ icon: LayoutGrid, label: "Dashboard", active: true }, { icon: Car, label: "Vehicles & Customers" }] },
  { label: "Service Operations", items: [{ icon: Wrench, label: "Job Cards" }, { icon: FileText, label: "Estimates" }, { icon: RotateCcw, label: "RWR" }] },
  { label: "Finance", items: [{ icon: ReceiptIndianRupee, label: "Payments & Invoices" }, { icon: ShoppingCart, label: "Purchase Orders" }] },
  { label: "Inventory & Records", items: [{ icon: Package, label: "Inventory" }] },
  { label: "Garage", items: [{ icon: UsersRound, label: "Staff Management" }, { icon: Building2, label: "Branches" }, { icon: Settings, label: "Settings" }] },
];

const QUICK_OPS = ["Add Customer & Vehicle", "Create Estimate", "Record Payment", "Stock Entry"];

const STATS = [
  { label: "Total Revenue", value: 94185, format: "inr", hint: "21 invoices issued this month" },
  { label: "Active Jobs", value: 10, format: "int", hint: "0 awaiting parts" },
  { label: "Vehicles in Workshop", value: 20, format: "int", hint: "10 ready for delivery" },
  { label: "Pending Payments", value: 9669, format: "inr", hint: "4 invoices · 4 overdue" },
] as const;

// Revenue in rupees; bar height is relative to the tallest month, as in TrendChart.
const MONTHS = [
  { m: "Jun", label: "₹707", v: 707 },
  { m: "Jul", label: "₹14.5K", v: 14500 },
  { m: "Aug", label: "₹43.9K", v: 43900 },
  { m: "Sep", label: "₹63.8K", v: 63800 },
  { m: "Oct", label: "₹56.5K", v: 56500 },
  { m: "Nov", label: "₹94.2K", v: 94185 },
];
const MAX = Math.max(...MONTHS.map((m) => m.v));

// Workshop Status groups and colours, as in CarVolf/src/features/overview/workshop-status.tsx.
const STATUS = [
  { label: "Checked In", count: 0, color: "var(--border-strong)" },
  { label: "Waiting", count: 0, color: "var(--tag-orange-icon)" },
  { label: "In Progress", count: 10, color: "var(--chart-1)" },
  { label: "Ready for Delivery", count: 10, color: "var(--tag-green-icon)" },
];
const TOTAL = STATUS.reduce((n, s) => n + s.count, 0);

function Donut() {
  const r = 38;
  const c = 2 * Math.PI * r;
  const gap = 2; // white seam between segments, like the chart's stroke
  const segments = STATUS.filter((s) => s.count > 0).reduce<{ label: string; color: string; len: number; start: number }[]>(
    (acc, s) => {
      const start = acc.length ? acc[acc.length - 1]!.start + acc[acc.length - 1]!.len : 0;
      return [...acc, { label: s.label, color: s.color, len: (s.count / TOTAL) * c, start }];
    },
    [],
  );
  return (
    <svg viewBox="0 0 100 100" className="size-36 -rotate-90 md:size-40">
      {segments.map((s, i) => (
        <circle
          key={s.label}
          className="ring-draw"
          style={{ ...idx(i), "--len": `${s.len - gap}`, "--c": `${c}` } as React.CSSProperties}
          cx="50"
          cy="50"
          r={r}
          fill="none"
          stroke={s.color}
          strokeWidth="14"
          strokeDasharray={`${s.len - gap} ${c}`}
          strokeDashoffset={-s.start}
        />
      ))}
    </svg>
  );
}

export function DashboardPreview() {
  return (
    <figure
      role="img"
      aria-label="CarVolf Garage Overview screen with sample data: quick operations, revenue, active jobs, vehicles in the workshop, pending payments, a six-month revenue trend and workshop status."
      className="tilt-in overflow-hidden rounded-dialog hairline border-ui-border-base bg-ui-sidebar-bg p-1.5 shadow-elevation-modal md:p-2"
    >
      <div aria-hidden className="flex select-none">
        {/* Sidebar */}
        <aside className="hidden w-52 shrink-0 flex-col gap-4 px-2 pt-3 pb-4 md:flex lg:w-56">
          <div className="flex items-center justify-between px-2">
            <Logo variant="light" className="w-24" />
            <Bell className="size-4 text-ui-sidebar-icon" />
          </div>
          {NAV_GROUPS.map((g) => (
            <div key={g.label} className="flex flex-col gap-0.5">
              <p className="px-2.5 pb-1 text-[10px] leading-4 font-medium tracking-wider text-ui-sidebar-label uppercase">{g.label}</p>
              {g.items.map((it) => {
                const active = "active" in it && it.active;
                return (
                  <span
                    key={it.label}
                    className={
                      "flex h-8 items-center gap-2.5 rounded-control px-2.5 txt-compact-small " +
                      (active ? "bg-ui-sidebar-active-bg text-ui-sidebar-active-fg" : "text-ui-sidebar-fg")
                    }
                  >
                    <it.icon className={"size-4 " + (active ? "" : "text-ui-sidebar-icon")} />
                    {it.label}
                  </span>
                );
              })}
            </div>
          ))}
        </aside>

        {/* Content surface */}
        <div className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-surface bg-ui-bg-subtle">
          {/* Top bar: title, scope and period; garage and profile on the right */}
          <div className="flex items-start justify-between gap-4 bg-ui-bg-base px-4 pt-3.5 md:px-5">
            <div className="min-w-0">
              <p className="h1-core text-ui-fg-base">Overview</p>
              <p className="truncate txt-compact-small text-ui-fg-subtle">Main Branch · Jaipur · This Month, 1 Nov 2026 – 30 Nov 2026</p>
            </div>
            <div className="hidden shrink-0 items-center gap-3 lg:flex">
              <div className="flex items-center gap-2">
                <Store className="size-4 text-ui-fg-icon" />
                <div>
                  <p className="txt-compact-small-plus text-ui-fg-base">CarVolf Demo Garage</p>
                  <p className="txt-compact-xsmall text-ui-fg-muted">Main Branch · Jaipur</p>
                </div>
              </div>
              <span className="h-8 hairline-l border-ui-border-base" />
              <div className="flex items-center gap-2">
                <span className="flex size-8 items-center justify-center rounded-control bg-ui-bg-interactive txt-compact-xsmall-plus text-ui-fg-on-color">TO</span>
                <div>
                  <p className="txt-compact-small-plus text-ui-fg-base">Test Owner</p>
                  <p className="txt-compact-xsmall text-ui-fg-muted">Garage Admin</p>
                </div>
                <ChevronDown className="size-4 text-ui-fg-icon" />
              </div>
            </div>
          </div>

          {/* Tabs row with the page action */}
          <div className="flex items-end justify-between gap-3 hairline-b border-ui-border-base bg-ui-bg-base px-4 pt-3 md:px-5">
            <div className="flex gap-1">
              <span className="border-b-2 border-ui-border-interactive px-3 pb-2.5 txt-compact-small-plus text-ui-fg-interactive">Overview</span>
              <span className="px-3 pb-2.5 txt-compact-small-plus text-ui-fg-subtle">Engineer Performance</span>
            </div>
            <span className="mb-2 hidden h-8 items-center gap-1.5 rounded-control hairline border-ui-border-strong bg-ui-button-neutral px-3 txt-compact-small-plus text-ui-fg-base sm:inline-flex">
              <Download className="size-3.5" />
              Export CSV
            </span>
          </div>

          <div className="flex flex-col gap-3 p-3 md:p-4">
            {/* Quick Operations, with the period filter on the right */}
            <div className="flex items-center gap-3 rounded-card hairline border-ui-border-base bg-ui-bg-base p-2.5">
              <p className="shrink-0 pl-1 txt-compact-small-plus text-ui-fg-base">Quick Operations</p>
              <div className="hidden min-w-0 flex-1 gap-1.5 overflow-hidden sm:flex">
                {QUICK_OPS.map((op, i) => (
                  <span
                    key={op}
                    style={idx(i)}
                    className="enter-row inline-flex h-7 shrink-0 items-center rounded-control hairline border-ui-border-strong bg-ui-button-neutral px-2.5 txt-compact-xsmall-plus text-ui-fg-base"
                  >
                    {op}
                  </span>
                ))}
              </div>
              <span className="ml-auto inline-flex h-8 w-32 shrink-0 items-center justify-between rounded-control hairline border-ui-border-field bg-ui-bg-field px-2.5 txt-compact-small text-ui-fg-base">
                This Month
                <ChevronDown className="size-4 text-ui-fg-icon" />
              </span>
            </div>

            {/* Headline numbers */}
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              {STATS.map((s) => (
                <div key={s.label} className="rounded-card hairline border-ui-border-base bg-ui-bg-base p-3.5">
                  <p className="txt-compact-small text-ui-fg-subtle">{s.label}</p>
                  <p className="mt-1 txt-numeric text-lg font-semibold text-ui-fg-base md:text-2xl">
                    <CountUp value={s.value} format={s.format} delay={900} />
                  </p>
                  <p className="truncate txt-compact-xsmall text-ui-fg-muted">{s.hint}</p>
                </div>
              ))}
            </div>

            <div className="grid gap-3 lg:grid-cols-[1.65fr_1fr]">
              {/* Revenue Trend: columns, latest month in brand blue, amounts above */}
              <div className="flex flex-col rounded-card hairline border-ui-border-base bg-ui-bg-base p-4">
                <p className="h3-core text-ui-fg-base">Revenue Trend · Last 6 Months</p>
                <div className="mt-4 flex h-44 items-end justify-between gap-1 sm:gap-3 md:h-52 md:gap-6 lg:flex-1">
                  {MONTHS.map((m, i) => (
                    <div key={m.m} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
                      <span className="txt-compact-xsmall txt-numeric whitespace-nowrap text-ui-fg-muted max-sm:text-[10px]">{m.label}</span>
                      <span
                        className={"grow-y w-full max-w-12 rounded-inner " + (i === MONTHS.length - 1 ? "bg-ui-bg-interactive" : "bg-chart-muted")}
                        style={{ height: `${Math.max((m.v / MAX) * 82, 2)}%`, ...idx(i) }}
                      />
                      <span className="txt-compact-xsmall text-ui-fg-muted">{m.m}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Workshop Status: donut with the total in the centre, legend, two-figure footer */}
              <div className="flex flex-col gap-3 rounded-card hairline border-ui-border-base bg-ui-bg-base p-4">
                <p className="h3-core text-ui-fg-base">Workshop Status</p>
                <div className="relative mx-auto">
                  <Donut />
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="txt-compact-xsmall text-ui-fg-subtle">Total Jobs</span>
                    <span className="txt-numeric text-xl font-semibold text-ui-fg-base">{TOTAL}</span>
                  </div>
                </div>
                <ul className="flex flex-col gap-1.5">
                  {STATUS.map((s) => (
                    <li key={s.label} className="flex items-center gap-2 txt-compact-small text-ui-fg-base">
                      <span className="size-2.5 shrink-0 rounded-inner" style={{ background: s.color }} />
                      <span className="flex-1">{s.label}</span>
                      <span className="txt-numeric text-ui-fg-subtle">{s.count}</span>
                    </li>
                  ))}
                </ul>
                <div className="grid grid-cols-2 rounded-inner hairline border-ui-border-base">
                  <div className="p-2.5">
                    <p className="txt-numeric text-base font-semibold text-ui-fg-base">20</p>
                    <p className="txt-compact-xsmall text-ui-fg-subtle">Vehicles in Workshop</p>
                  </div>
                  <div className="hairline-l border-ui-border-base p-2.5">
                    <p className="txt-numeric text-base font-semibold text-ui-fg-base">10</p>
                    <p className="txt-compact-xsmall text-ui-fg-subtle">Ready for Delivery</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <figcaption className="px-2 pt-1.5 pb-0.5 text-right txt-compact-xsmall text-ui-sidebar-label">Sample data</figcaption>
    </figure>
  );
}
