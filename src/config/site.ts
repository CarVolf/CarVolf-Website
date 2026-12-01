/**
 * Business details shown on the site. Values marked TODO are placeholders waiting for the
 * real detail; `isPlaceholder` hides links that would go nowhere. An empty value is hidden.
 */
export const site = {
  name: "CarVolf Garage",
  /** Shown in the footer copyright. Use the registered company name once it is final. */
  company: "CarVolf",
  tagline: "Garage management software for car service garages in India",
  /** Where "Garage Login" goes: the dashboard app. */
  appUrl: "https://garage.carvolf.com",
  email: "hello@carvolf.com", // shown on the website; contact requests are emailed to carvolfgarage@gmail.com (scripts/enquiry-email.gs)
  /** Hidden for now: an empty value hides it everywhere. E.164 without "+" for wa.me, e.g. 919876543210 */
  whatsapp: "",
  /** Hidden for now: an empty value hides it everywhere. */
  phone: "",
  address: "339, Precious Mall, Adarsh Nagar, Jaipur",
  /** Hidden for now (empty). */
  gstin: "",
  hours: "9:30 AM to 6:00 PM",
} as const;

export function isPlaceholder(value: string) {
  return value.startsWith("TODO");
}

/** Shown on the site: set, and not a TODO placeholder. */
export function isShown(value: string) {
  return value !== "" && !isPlaceholder(value);
}

export function whatsappLink(text: string) {
  return isShown(site.whatsapp) ? `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}` : "#contact";
}

export function appLink() {
  return isPlaceholder(site.appUrl) ? "#contact" : site.appUrl;
}

/** GST on the subscription, in percent. Plan prices below already include it. */
export const GST_RATE = 18;

/** Discount on the monthly price when billed yearly, in percent. */
export const YEARLY_DISCOUNT = 15;

/** Per-month price on yearly billing, rounded to the rupee. */
function yearlyOf(monthly: number) {
  return Math.round(monthly * (1 - YEARLY_DISCOUNT / 100));
}

/** Plans as seeded in the dashboard (CarVolf/scripts/lib/masters.ts). Prices in rupees per month, including GST. */
export const plans = [
  {
    code: "free",
    name: "Free",
    monthly: 0,
    yearly: 0,
    blurb: "For a single bay trying CarVolf on real jobs.",
    limits: ["1 branch", "5 staff (plus the Garage Admin)", "30 vehicles a month"],
    includes: ["Check-in to delivery", "Job sheets and estimates", "GST invoices and payments", "Customers and vehicles"],
  },
  {
    code: "professional",
    name: "Professional",
    monthly: 2999,
    yearly: yearlyOf(2999),
    popular: true,
    blurb: "For a working garage with a front desk, a store and a workshop.",
    limits: ["1 branch", "15 staff", "500 vehicles a month"],
    includes: ["Everything in Free", "Inventory and purchase orders", "Quality control", "Reports and documents", "Reminders and feedback"],
  },
  {
    code: "business",
    name: "Business",
    monthly: 4999,
    yearly: yearlyOf(4999),
    blurb: "For owners running more than one location.",
    limits: ["5 branches", "50 staff", "2,500 vehicles a month"],
    includes: ["Everything in Professional", "Branch switching and per-branch stock", "Activity logs"],
  },
  {
    code: "enterprise",
    name: "Enterprise",
    monthly: null,
    yearly: null,
    blurb: "For chains and dealer networks with custom needs.",
    limits: ["Unlimited branches", "Unlimited staff", "Unlimited vehicles"],
    includes: ["Every module", "Onboarding support", "Custom plan limits"],
  },
] as const;
