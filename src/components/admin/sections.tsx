"use client";

import { Group, ListField, NumberField, SelectField, TextField, Toggle, type Path } from "@/components/admin/fields";
import { ICON_NAMES } from "@/content/icons";
import { PHOTO_NAMES, type SiteContent } from "@/content/schema";

/* One editor per part of the page. Lengths and limits mirror src/content/schema.ts. */

const ICON_OPTIONS = ICON_NAMES.map((n) => ({ value: n, label: n.replace(/-/g, " ") }));
const PHOTO_OPTIONS = PHOTO_NAMES.map((n) => ({ value: n, label: n.replace(/-/g, " ") }));
const HIGHLIGHT_HINT = "Shown in the blue gradient. Must be copied exactly from the title; leave empty for none.";

function Intro({ path, bodyLabel = "Text under the title", withBody = true }: { path: Path; bodyLabel?: string; withBody?: boolean }) {
  return (
    <>
      <TextField path={[...path, "eyebrow"]} label="Small label above the title" max={40} />
      <TextField path={[...path, "title"]} label="Title" max={120} />
      <TextField path={[...path, "highlight"]} label="Highlighted words" hint={HIGHLIGHT_HINT} max={60} />
      {withBody ? <TextField path={[...path, "body"]} label={bodyLabel} max={400} multiline /> : null}
    </>
  );
}

function StringList({ path, label, hint, max, maxLength, min = 0, fixed }: { path: Path; label: string; hint?: string; max?: number; maxLength: number; min?: number; fixed?: boolean }) {
  return (
    <ListField<string> path={path} label={label} hint={hint} min={min} max={max} fixed={fixed} make={() => ""} itemLabel={(s) => s}>
      {(i) => <TextField path={[...path, i]} label="Text" max={maxLength} />}
    </ListField>
  );
}

export function BusinessSection() {
  const p = ["business"];
  return (
    <Group title="Business details" description="Shown in the contact section, the footer and the header. An empty field is hidden on the site.">
      <TextField path={[...p, "name"]} label="Product name" max={60} />
      <TextField path={[...p, "company"]} label="Company name (footer copyright)" max={80} />
      <TextField path={[...p, "tagline"]} label="Footer tagline" max={160} />
      <TextField path={[...p, "appUrl"]} label="Garage Login address" hint="Where the Garage Login button goes, e.g. https://garage.carvolf.com" max={200} />
      <TextField path={[...p, "email"]} label="Email" max={120} />
      <TextField path={[...p, "phone"]} label="Phone" hint="e.g. +91 98765 43210" max={20} />
      <TextField path={[...p, "whatsapp"]} label="WhatsApp number" hint="Country code and number, digits only: 919876543210" max={15} />
      <TextField path={[...p, "address"]} label="Office address" max={200} multiline />
      <TextField path={[...p, "hours"]} label="Working hours" max={80} />
      <TextField path={[...p, "gstin"]} label="GSTIN (footer)" max={15} />
    </Group>
  );
}

export function SeoSection() {
  return (
    <Group
      title="Search listing"
      description="The title and description search engines and link previews show. These change on the next deploy (they are built into the page's head), not straight away."
    >
      <TextField path={["seo", "title"]} label="Page title" max={80} />
      <TextField path={["seo", "description"]} label="Description" max={200} multiline />
    </Group>
  );
}

export function HeroSection() {
  const p = ["hero"];
  return (
    <>
      <Group title="Headline" description="The top of the page, over the video.">
        <TextField path={[...p, "badge"]} label="Badge above the headline" hint="Leave empty to hide it." max={60} />
        <TextField path={[...p, "rolesIntro"]} label="Words before the rotating role" max={30} />
        <StringList path={[...p, "roles"]} label="Rotating roles" hint="Exactly four; the animation is timed for four. Keep them short so they fit on a phone." maxLength={26} fixed />
        <TextField
          path={[...p, "headline"]}
          label="Headline for search engines and screen readers"
          hint="Not shown on screen: it is the page's main heading for Google and for blind visitors."
          max={200}
          multiline
        />
        <TextField path={[...p, "lead"]} label="Paragraph under the headline" max={400} multiline />
        <TextField path={[...p, "primaryCta"]} label="Main button (goes to the demo form)" max={30} />
        <TextField path={[...p, "secondaryCta"]} label="Second button (goes to pricing)" max={30} />
        <StringList path={[...p, "trust"]} label="Short points under the buttons" max={4} maxLength={40} />
      </Group>
      <Group title="Quick facts" description="The four boxes at the bottom of the hero.">
        <ListField<SiteContent["hero"]["facts"][number]> path={[...p, "facts"]} label="Facts" fixed itemLabel={(f) => f.value}>
          {(i) => (
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField path={[...p, "facts", i, "value"]} label="Big text" max={30} />
              <TextField path={[...p, "facts", i, "label"]} label="Small text" max={60} />
            </div>
          )}
        </ListField>
      </Group>
    </>
  );
}

export function OverviewSection() {
  return (
    <Group title="Overview" description="The section with the dashboard picture.">
      <Intro path={["overview"]} />
    </Group>
  );
}

export function WorkflowSection() {
  const p = ["workflow"];
  return (
    <Group title="How It Works" description="The numbered six-step timeline. Steps 1 to 3 are marked as inside the Job Card.">
      <Intro path={p} />
      <TextField path={[...p, "cardLabel"]} label="Label over steps 1 to 3 (wide screens)" max={60} />
      <ListField<SiteContent["workflow"]["steps"][number]> path={[...p, "steps"]} label="Steps" fixed itemLabel={(s) => s.title}>
        {(i) => (
          <>
            <div className="grid gap-4 sm:grid-cols-[1fr_12rem]">
              <TextField path={[...p, "steps", i, "title"]} label="Title" max={30} />
              <SelectField path={[...p, "steps", i, "icon"]} label="Icon" options={ICON_OPTIONS} />
            </div>
            <TextField path={[...p, "steps", i, "body"]} label="Text" max={160} multiline />
          </>
        )}
      </ListField>
    </Group>
  );
}

export function FeaturesSection() {
  return (
    <Group
      title="Features"
      description="The six feature bands with a photo and a product screen. The screens are part of the design, so the number of bands is fixed."
    >
      <ListField<SiteContent["features"][number]> path={["features"]} label="Bands" fixed itemLabel={(f) => f.tab}>
        {(i) => {
          const p = ["features", i];
          return (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField path={[...p, "tab"]} label="Tab name" max={20} />
                <TextField path={[...p, "eyebrow"]} label="Small label above the title" max={40} />
              </div>
              <TextField path={[...p, "title"]} label="Title" max={80} />
              <TextField path={[...p, "highlight"]} label="Highlighted words" hint={HIGHLIGHT_HINT} max={60} />
              <TextField path={[...p, "body"]} label="Text" max={300} multiline />
              <TextField path={[...p, "caption"]} label="Caption under the text" max={80} />
              <StringList path={[...p, "points"]} label="Points" min={1} max={5} maxLength={160} />
              <div className="grid gap-4 sm:grid-cols-[12rem_1fr]">
                <SelectField path={[...p, "photo"]} label="Photo" options={PHOTO_OPTIONS} />
                <TextField path={[...p, "photoAlt"]} label="Photo description (for screen readers)" max={160} />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField path={[...p, "chipLabel"]} label="Floating chip: label" hint="Leave both chip fields empty to hide it." max={40} />
                <TextField path={[...p, "chipValue"]} label="Floating chip: value" max={40} />
              </div>
            </>
          );
        }}
      </ListField>
    </Group>
  );
}

export function ModulesSection() {
  const p = ["modules"];
  return (
    <Group title="Modules" description="The Everything Included checklist and the scrolling strip under the dashboard.">
      <TextField path={[...p, "eyebrow"]} label="Small label above the title" max={40} />
      <TextField path={[...p, "title"]} label="Title" max={120} />
      <TextField path={[...p, "highlight"]} label="Highlighted words" hint={HIGHLIGHT_HINT} max={60} />
      <TextField path={[...p, "note"]} label="Note under the title" max={160} />
      <ListField<SiteContent["modules"]["items"][number]>
        path={[...p, "items"]}
        label="Modules"
        min={1}
        max={30}
        make={() => ({ icon: "circle-check", title: "" })}
        itemLabel={(m) => m.title}
      >
        {(i) => (
          <div className="grid gap-4 sm:grid-cols-[1fr_12rem]">
            <TextField path={[...p, "items", i, "title"]} label="Name" max={40} />
            <SelectField path={[...p, "items", i, "icon"]} label="Icon" options={ICON_OPTIONS} />
          </div>
        )}
      </ListField>
    </Group>
  );
}

export function PricingSection() {
  const p = ["pricing"];
  return (
    <>
      <Group title="Pricing">
        <Intro path={p} />
        <div className="grid gap-4 sm:grid-cols-2">
          <NumberField path={[...p, "gstRate"]} label="GST included in prices" suffix="%" />
          <NumberField path={[...p, "yearlyDiscount"]} label="Yearly billing discount" hint="0 hides the Save label." suffix="%" />
        </div>
      </Group>
      <Group
        title="Plans"
        description="Four plans, matching the plans in the CarVolf dashboard. Changing a price here doesn't change what the dashboard charges: update both."
      >
        <ListField<SiteContent["pricing"]["plans"][number]> path={[...p, "plans"]} label="Plans" fixed itemLabel={(pl) => pl.name}>
          {(i) => {
            const q = [...p, "plans", i];
            return (
              <>
                <div className="grid gap-4 sm:grid-cols-2">
                  <TextField path={[...q, "name"]} label="Name" max={30} />
                  <TextField path={[...q, "cta"]} label="Button text" max={30} />
                </div>
                <NumberField path={[...q, "monthly"]} label="Monthly price, including GST" hint="Leave empty to show Custom." nullable suffix="₹ / month" />
                <Toggle path={[...q, "popular"]} label="Mark as Most Chosen" />
                <TextField path={[...q, "blurb"]} label="Who it's for" max={160} />
                <StringList path={[...q, "limits"]} label="Limits (tags)" max={6} maxLength={60} />
                <StringList path={[...q, "includes"]} label="What's included" max={12} maxLength={80} />
              </>
            );
          }}
        </ListField>
      </Group>
    </>
  );
}

export function AndroidSection() {
  const p = ["android"];
  return (
    <Group
      title="Android App"
      description="The Download the App section. Upload the APK to Google Drive (or a GitHub release), then paste its link here. Visitors get the new link as soon as you publish."
    >
      <TextField
        path={[...p, "link"]}
        label="Download link"
        hint="In Drive: Share → General access → Anyone with the link → Copy link. Leave empty to show a coming soon message."
        placeholder="https://drive.google.com/file/d/…/view"
        max={400}
      />
      <div className="grid items-start gap-4 sm:grid-cols-3">
        <TextField path={[...p, "version"]} label="App version" placeholder="1.0.0" max={20} />
        <TextField path={[...p, "minAndroid"]} label="Oldest Android" placeholder="8.0" max={10} />
        <TextField path={[...p, "size"]} label="File size" placeholder="24.6 MB" max={20} />
      </div>
    </Group>
  );
}

export function FaqSection() {
  const p = ["faq"];
  return (
    <Group title="FAQ">
      <Intro path={p} />
      <ListField<SiteContent["faq"]["items"][number]>
        path={[...p, "items"]}
        label="Questions"
        min={1}
        max={20}
        make={() => ({ q: "", a: "" })}
        itemLabel={(f) => f.q}
      >
        {(i) => (
          <>
            <TextField path={[...p, "items", i, "q"]} label="Question" max={160} />
            <TextField path={[...p, "items", i, "a"]} label="Answer" max={800} multiline />
          </>
        )}
      </ListField>
    </Group>
  );
}

export function CtaSection() {
  const p = ["cta"];
  return (
    <Group title="Call to action" description="The dark panel with the garage photo near the bottom of the page.">
      <TextField path={[...p, "title"]} label="Title" max={120} />
      <TextField path={[...p, "highlight"]} label="Highlighted words" hint={HIGHLIGHT_HINT} max={60} />
      <TextField path={[...p, "body"]} label="Text" max={300} multiline />
      <TextField path={[...p, "button"]} label="Button text" max={30} />
      <TextField path={[...p, "whatsappMessage"]} label="WhatsApp starting message" hint="Used when a WhatsApp number is set in Business details." max={200} />
    </Group>
  );
}

export function ContactSection() {
  return (
    <Group title="Contact" description="The section beside the Book a Demo form. Email, phone and address come from Business details.">
      <Intro path={["contact"]} />
    </Group>
  );
}
