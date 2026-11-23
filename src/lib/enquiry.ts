import { z } from "zod";
import { OTHER_CITY, STATES, tierCities } from "@/lib/locations";

/** Choice lists shared by the form (labels) and the server action (validation). */
export const BRANCH_OPTIONS = ["1", "2 to 5", "6 or more"] as const;
export const VOLUME_OPTIONS = ["Under 25", "25 to 100", "100 to 500", "500+"] as const;
export const PLAN_OPTIONS = ["Free", "Professional", "Business", "Enterprise", "Not sure"] as const;
export const TIME_OPTIONS = ["Morning", "Afternoon", "Evening"] as const;

const text = (label: string, max: number) =>
  z.string().trim().min(1, `Enter ${label}.`).max(max, `${label[0]!.toUpperCase()}${label.slice(1)} is too long.`);

const optionalText = (max: number) => z.string().trim().max(max, "This is too long.").optional().default("");

/** Indian mobile: 10 digits starting 6-9, optionally prefixed +91 / 91 / 0; spaces and dashes ignored. */
const mobile = z
  .string()
  .trim()
  .transform((v) => v.replace(/[\s-]/g, ""))
  .refine((v) => /^(?:\+?91|0)?[6-9]\d{9}$/.test(v), "Enter a 10-digit mobile number.")
  .transform((v) => `+91${v.slice(-10)}`);

export const enquirySchema = z
  .object({
  name: text("your name", 80),
  mobile,
  email: z
    .string()
    .trim()
    .max(120)
    .refine((v) => v === "" || z.email().safeParse(v).success, "Enter a valid email address, or leave it empty.")
    .optional()
    .default(""),
  garage: text("the garage name", 120),
  state: z.enum(STATES, { error: "Choose the state." }),
  /** A Tier 1 or 2 city of the chosen state, or OTHER_CITY with the name in cityOther. */
  city: z.string().trim().min(1, "Choose the city.").max(60),
  cityOther: optionalText(60),
  branches: z.enum(BRANCH_OPTIONS, { error: "Choose the number of branches." }),
  volume: z.enum(VOLUME_OPTIONS, { error: "Choose vehicles serviced a month." }),
  plan: z.enum(PLAN_OPTIONS).optional().default("Not sure"),
  demoTime: z.enum(TIME_OPTIONS).optional().or(z.literal("")).default(""),
  message: optionalText(1000),
  consent: z.literal("on", { error: "Tick the box so we can contact you." }),
  })
  .superRefine((v, ctx) => {
    if (v.city === OTHER_CITY) {
      if (!v.cityOther) ctx.addIssue({ code: "custom", path: ["cityOther"], message: "Enter the city name." });
    } else if (!tierCities(v.state).some((c) => c.name === v.city)) {
      ctx.addIssue({ code: "custom", path: ["city"], message: "Choose a city in the selected state." });
    }
  })
  .transform(({ cityOther, ...v }) => {
    const listed = tierCities(v.state).find((c) => c.name === v.city);
    return {
      ...v,
      city: listed ? listed.name : cityOther,
      cityTier: listed ? (`Tier ${listed.tier}` as const) : ("Other" as const),
    };
  });

export type Enquiry = z.output<typeof enquirySchema>;
export type EnquiryField = keyof z.input<typeof enquirySchema>;

export type EnquiryState =
  | { status: "idle" }
  | { status: "success"; name: string }
  | { status: "error"; message: string; fieldErrors?: Partial<Record<EnquiryField, string>>; values?: Record<string, string> };
