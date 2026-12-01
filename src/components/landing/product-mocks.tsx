import { Check, QrCode } from "lucide-react";
import { idx } from "@/components/landing/motion";
import { Badge } from "@/components/ui/badge";

/*
 * Small static renderings of real dashboard screens for the feature rows.
 * Same tokens and components as the app; all values are sample data.
 */

function MockCard({ title, meta, children }: { title: string; meta?: string; children: React.ReactNode }) {
  return (
    <div className="overflow-hidden rounded-card hairline border-ui-border-base bg-ui-bg-base">
      <div className="flex items-center justify-between gap-3 hairline-b border-ui-border-base px-4 py-3">
        <p className="h3-core text-ui-fg-base">{title}</p>
        {meta ? <p className="txt-compact-xsmall text-ui-fg-muted">{meta}</p> : null}
      </div>
      {children}
    </div>
  );
}

/** A phone around a mock: a notch and status bar, the screen edge to edge. */
export function PhoneFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="phone-frame">
      <div className="phone-screen">
        <div aria-hidden className="relative flex h-9 items-center justify-between px-6 txt-compact-xsmall-plus txt-numeric text-ui-fg-base">
          <span>9:41</span>
          <span className="absolute top-2 left-1/2 h-5 w-20 -translate-x-1/2 rounded-full bg-black" />
          <span className="flex items-center gap-1">
            <span className="h-2 w-3 rounded-[2px] bg-ui-fg-base" />
            <span className="h-2 w-4 rounded-[2px] hairline border-ui-fg-base" />
          </span>
        </div>
        {/* The mock's own card edge would double the screen edge. */}
        <div className="pb-4 [&>div]:rounded-none [&>div]:border-x-0 [&>div]:border-b-0">{children}</div>
      </div>
    </div>
  );
}

/** A browser window around a mock, on the app's own address. */
export function BrowserFrame({ children, address }: { children: React.ReactNode; address: string }) {
  return (
    <div className="browser-frame w-full max-w-lg">
      <div aria-hidden className="flex h-10 items-center gap-3 px-4">
        <span className="flex gap-1.5">
          <span className="size-2.5 rounded-full bg-white/20" />
          <span className="size-2.5 rounded-full bg-white/20" />
          <span className="size-2.5 rounded-full bg-white/20" />
        </span>
        <span className="mx-auto flex h-6 max-w-56 flex-1 items-center justify-center rounded-md bg-white/8 px-3 txt-compact-xsmall text-ui-fg-muted">
          {address}
        </span>
        <span className="w-[42px]" />
      </div>
      <div className="[&>div]:rounded-none [&>div]:border-x-0 [&>div]:border-b-0">{children}</div>
    </div>
  );
}

/** A floating detail chip over a device frame, frosted like the nav. */
export function FloatChip({ label, value, className, delay = 0 }: { label: string; value: string; className?: string; delay?: number }) {
  return (
    <div
      style={{ "--float-delay": `${delay}s` } as React.CSSProperties}
      className={
        "float-chip glass absolute z-10 hidden rounded-[14px] px-4 py-3 shadow-elevation-modal sm:block " +
        (className ?? "")
      }
    >
      <p className="txt-compact-xsmall text-ui-fg-muted">{label}</p>
      <p className="txt-compact-medium-plus txt-numeric text-ui-fg-base">{value}</p>
    </div>
  );
}

export function CheckInMock() {
  const steps = [
    { label: "Check-In", done: true },
    { label: "Inspection", done: true },
    { label: "Estimate Approved", done: true },
    { label: "Job Sheet", current: true },
    { label: "Quality Control" },
    { label: "Invoice" },
    { label: "Gate Pass" },
  ];
  return (
    <MockCard title="Maruti Swift VXi" meta="Checked in 10:42 AM">
      <div className="flex flex-col gap-4 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono txt-compact-small-plus text-ui-fg-base">JOB-2611-0142</span>
          <span className="font-mono txt-compact-small text-ui-fg-muted">MH 12 AB 3456</span>
          <Badge color="blue">In Progress</Badge>
        </div>
        <dl className="grid grid-cols-3 gap-2">
          {[
            ["Odometer", "42,310 km"],
            ["Fuel", "1/2"],
            ["Bay", "Bay 3"],
          ].map(([k, v]) => (
            <div key={k} className="rounded-inner bg-ui-bg-subtle px-3 py-2">
              <dt className="txt-compact-xsmall text-ui-fg-muted">{k}</dt>
              <dd className="txt-compact-small-plus txt-numeric text-ui-fg-base">{v}</dd>
            </div>
          ))}
        </dl>
        <ol className="flex flex-col">
          {steps.map((s, i) => (
            <li key={s.label} className="flex items-center gap-3 py-1.5">
              <span
                style={idx(i)}
                className={
                  "flex size-5 shrink-0 items-center justify-center rounded-tag " +
                  (s.done
                    ? "tick bg-ui-bg-interactive text-ui-fg-on-color"
                    : s.current
                      ? "hairline border-ui-border-interactive bg-ui-bg-highlight"
                      : "hairline border-ui-border-strong")
                }
              >
                {s.done ? <Check className="size-3" strokeWidth={2.5} /> : <span className="sr-only">{i + 1}</span>}
              </span>
              <span className={"txt-compact-small " + (s.current ? "font-medium text-ui-fg-base" : s.done ? "text-ui-fg-subtle" : "text-ui-fg-muted")}>
                {s.label}
              </span>
            </li>
          ))}
        </ol>
      </div>
    </MockCard>
  );
}

export function EstimateMock() {
  const lines = [
    { name: "Periodic service, 40,000 km", kind: "Labour", amt: "2,450.00" },
    { name: "Brake pads, front", kind: "Part", amt: "1,860.00" },
    { name: "Engine oil 5W-30, 3.5 L", kind: "Part", amt: "1,540.00" },
    { name: "Wheel alignment", kind: "Labour", amt: "600.00" },
  ];
  return (
    <MockCard title="Estimate EST-2611-0088" meta="Version 2">
      <table className="w-full">
        <tbody>
          {lines.map((l) => (
            <tr key={l.name} className="hairline-b border-ui-border-base">
              <td className="px-4 py-2.5">
                <p className="txt-compact-small text-ui-fg-base">{l.name}</p>
                <p className="txt-compact-xsmall text-ui-fg-muted">{l.kind}</p>
              </td>
              <td className="px-4 py-2.5 text-right txt-compact-small txt-numeric text-ui-fg-base">₹{l.amt}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="flex items-center justify-between gap-3 px-4 py-3">
        <Badge color="green">Approved by Customer</Badge>
        <p className="txt-compact-medium-plus txt-numeric text-ui-fg-base">₹6,450.00</p>
      </div>
    </MockCard>
  );
}

export function InvoiceMock() {
  const rows = [
    ["Taxable value", "₹6,450.00"],
    ["CGST 9%", "₹580.50"],
    ["SGST 9%", "₹580.50"],
  ];
  return (
    <MockCard title="Tax Invoice" meta="FY 2026-27">
      <div className="flex flex-col gap-3 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono txt-compact-small-plus text-ui-fg-base">INV-2026-0418</span>
          <Badge color="orange">Partial</Badge>
        </div>
        <dl className="flex flex-col gap-1.5">
          {rows.map(([k, v]) => (
            <div key={k} className="flex justify-between txt-compact-small">
              <dt className="text-ui-fg-subtle">{k}</dt>
              <dd className="txt-numeric text-ui-fg-base">{v}</dd>
            </div>
          ))}
          <div className="mt-1 flex justify-between hairline-t border-ui-border-base pt-2.5 txt-compact-medium-plus">
            <dt className="text-ui-fg-base">Total</dt>
            <dd className="txt-numeric text-ui-fg-base">₹7,611.00</dd>
          </div>
          <div className="flex justify-between txt-compact-small">
            <dt className="text-ui-fg-subtle">Paid by UPI</dt>
            <dd className="txt-numeric text-ui-fg-base">₹5,000.00</dd>
          </div>
          <div className="flex justify-between txt-compact-small">
            <dt className="text-ui-fg-subtle">Balance</dt>
            <dd className="txt-numeric font-medium text-ui-fg-base">₹2,611.00</dd>
          </div>
        </dl>
        <div className="flex items-center gap-3 rounded-inner bg-ui-bg-subtle p-3">
          <QrCode className="size-10 text-ui-fg-base" strokeWidth={1.25} />
          <p className="txt-compact-xsmall text-ui-fg-subtle">Customer scans the UPI QR on the invoice to pay the balance.</p>
        </div>
      </div>
    </MockCard>
  );
}

export function InventoryMock() {
  const parts = [
    { name: "Oil filter", no: "16510M68K00", stock: "24", status: "In Stock", color: "green" },
    { name: "Brake pads, front", no: "55810M74L10", stock: "3", status: "Low Stock", color: "orange" },
    { name: "Air filter", no: "13780M68K00", stock: "0", status: "Out of Stock", color: "red" },
    { name: "Wiper blade 22 in", no: "WB-22-STD", stock: "12", status: "In Stock", color: "green" },
  ] as const;
  return (
    <MockCard title="Inventory" meta="Shivaji Nagar">
      <table className="w-full">
        <thead>
          <tr className="hairline-b border-ui-border-base text-left txt-compact-small-plus text-ui-fg-subtle">
            <th className="px-4 py-2 font-medium">Part</th>
            <th className="px-4 py-2 text-right font-medium">Stock</th>
            <th className="hidden px-4 py-2 text-right font-medium sm:table-cell">Status</th>
          </tr>
        </thead>
        <tbody>
          {parts.map((p) => (
            <tr key={p.no} className="hairline-b border-ui-border-base last:border-b-0">
              <td className="px-4 py-2.5">
                <p className="txt-compact-small text-ui-fg-base">{p.name}</p>
                <p className="txt-compact-xsmall text-ui-fg-muted">
                  <span className="font-mono">{p.no}</span>
                </p>
              </td>
              <td className="px-4 py-2.5 text-right txt-compact-small txt-numeric text-ui-fg-base">{p.stock}</td>
              <td className="hidden px-4 py-2.5 text-right sm:table-cell">
                <Badge color={p.color}>{p.status}</Badge>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </MockCard>
  );
}

export function GatePassMock() {
  return (
    <MockCard title="Gate Pass" meta="Delivery">
      <div className="flex flex-col gap-4 p-4">
        <div className="flex items-center gap-4">
          <div className="flex size-20 shrink-0 items-center justify-center rounded-inner hairline border-ui-border-base">
            <QrCode className="size-14 text-ui-fg-base" strokeWidth={1.1} />
          </div>
          <div className="min-w-0">
            <p className="font-mono txt-compact-medium-plus text-ui-fg-base">GP-2611-0097</p>
            <p className="txt-compact-small text-ui-fg-subtle">Hyundai Creta SX</p>
            <p className="txt-compact-xsmall text-ui-fg-muted">
              <span className="font-mono">KA 03 MN 7781</span>
            </p>
          </div>
        </div>
        <ul className="flex flex-col gap-2">
          {["Invoice paid in full", "Delivery checklist complete", "Customer OTP verified"].map((t) => (
            <li key={t} className="flex items-center gap-2.5 txt-compact-small text-ui-fg-base">
              <Check className="size-4 text-ui-fg-interactive" strokeWidth={2} aria-hidden />
              {t}
            </li>
          ))}
        </ul>
        <span className="inline-flex h-10 items-center justify-center rounded-control bg-ui-bg-interactive txt-compact-medium-plus text-ui-fg-on-color">
          Release Vehicle
        </span>
      </div>
    </MockCard>
  );
}

export function RolesMock() {
  const roles = [
    { role: "Garage Admin", lands: "Overview", rights: "All modules" },
    { role: "Service Advisor", lands: "Overview", rights: "Check-in, estimates, invoices" },
    { role: "Technician", lands: "Job Sheets", rights: "Assigned jobs only" },
    { role: "QC Inspector", lands: "Job Sheets", rights: "Quality control" },
    { role: "Store Keeper", lands: "Job Sheets", rights: "Inventory, purchase orders" },
    { role: "Accountant", lands: "Overview", rights: "Invoices, payments, exports" },
  ];
  return (
    <MockCard title="Roles" meta="8 templates">
      <ul>
        {roles.map((r) => (
          <li key={r.role} className="flex items-center justify-between gap-3 hairline-b border-ui-border-base px-4 py-2.5 last:border-b-0">
            <div className="min-w-0">
              <p className="txt-compact-small-plus text-ui-fg-base">{r.role}</p>
              <p className="truncate txt-compact-xsmall text-ui-fg-muted">{r.rights}</p>
            </div>
            <Badge>{r.lands}</Badge>
          </li>
        ))}
      </ul>
    </MockCard>
  );
}
