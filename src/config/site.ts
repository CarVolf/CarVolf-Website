/**
 * Default business details (the admin panel can change them: src/content). Shown on the site. Values marked TODO are placeholders waiting for the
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

type Business = { whatsapp: string; appUrl: string };

export function isPlaceholder(value: string) {
  return value.startsWith("TODO");
}

/** Shown on the site: set, and not a TODO placeholder. */
export function isShown(value: string) {
  return value !== "" && !isPlaceholder(value);
}

export function whatsappLink(business: Business, text: string) {
  return isShown(business.whatsapp) ? `https://wa.me/${business.whatsapp}?text=${encodeURIComponent(text)}` : "#contact";
}

export function appLink(business: Business) {
  return isShown(business.appUrl) ? business.appUrl : "#contact";
}
