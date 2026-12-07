"use client";

import { ArrowRight, Check, Clock, Download, Mail, MapPin, MessageCircle, Phone, Tablet } from "lucide-react";
import { useEffect, useState } from "react";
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
import { appLink, isShown, whatsappLink } from "@/config/site";
import { ICONS } from "@/content/icons";
import { fetchPublished, type Published } from "@/content/live";
import type { SiteContent } from "@/content/schema";
import type { AndroidDownload } from "@/lib/android-apk";
import { cn } from "@/lib/utils";

/** Accent tones (globals.css), one per feature band. */
type Tone = "tone-blue" | "tone-purple" | "tone-orange" | "tone-green";

/** Feature bands, in page order: anchor id, product screen and look. The text comes from content.features. */
const BANDS = [
  { id: "feature-front-desk", tone: "tone-blue", frame: "phone", mock: <CheckInMock />, side: "right", delay: 0 },
  { id: "feature-workshop", tone: "tone-orange", frame: "browser", mock: <EstimateMock />, side: "left", delay: 1.5 },
  { id: "feature-accounts", tone: "tone-green", frame: "browser", mock: <InvoiceMock />, side: "right", delay: 0.8 },
  { id: "feature-store", tone: "tone-purple", frame: "browser", mock: <InventoryMock />, side: "left", delay: 2.2 },
  { id: "feature-delivery", tone: "tone-blue", frame: "phone", mock: <GatePassMock />, side: "left", delay: 1.1 },
  { id: "feature-team", tone: "tone-orange", frame: "phone", mock: <RolesMock />, side: "right", delay: 1.6 },
] as const satisfies readonly { id: string; tone: Tone; frame: "phone" | "browser"; mock: React.ReactNode; side: "left" | "right"; delay: number }[];

/** Steps 1 to 3 of How It Works happen inside the Job Card opened at check-in. */
const IN_CARD_STEPS = 3;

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
  points: readonly string[];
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

/** Steps under the download button: what a visitor sees when installing an APK from the browser. */
const INSTALL_STEPS = [
  "Tap Download on your Android phone.",
  "Open the file. If Android asks, allow installs from your browser.",
  "Open CarVolf Garage and sign in with your garage account.",
];

/** How long the "coming soon" toast stays up. */
const TOAST_MS = 4000;

/*
 * "Download the App": the Android APK, served from this site by Firebase Hosting
 * (src/config/android-app.ts, src/lib/android-apk.ts). Until an APK is configured (`android` is
 * null) the section still shows, and the button shows a "coming soon" toast instead of downloading.
 */
function DownloadApp({ android }: { android: AndroidDownload | null }) {
  const [toast, setToast] = useState(false);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(false), TOAST_MS);
    return () => clearTimeout(t);
  }, [toast]);
  const label = (
    <>
      <Download aria-hidden />
      <RollLabel>Download for Android</RollLabel>
    </>
  );
  return (
    <section id="download" aria-labelledby="download-title" className="tone-green hairline-t border-ui-border-base bg-ui-bg-subtle py-16 sm:py-24">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 md:px-8 lg:grid-cols-[1.2fr_1fr] lg:gap-20">
        <div className="flex min-w-0 flex-col gap-8">
          <SectionIntro
            id="download-title"
            tone="tone-green"
            eyebrow="Android App"
            title="Your garage, in your pocket"
            highlight="in your pocket"
            body="Check vehicles in, update job cards and approve estimates from the workshop floor. Download the CarVolf Garage app for Android."
          />
          <div className="flex flex-col gap-3" {...reveal(100)}>
            <div>
              {android ? (
                <a href={android.href} download className={buttonVariants({ size: "large" })}>
                  {label}
                </a>
              ) : (
                <button type="button" onClick={() => setToast(true)} className={buttonVariants({ size: "large" })}>
                  {label}
                </button>
              )}
            </div>
            {android ? (
              <p className="txt-compact-small text-ui-fg-subtle">
                Version {android.version} · {android.size} · Android {android.minAndroid} or later
              </p>
            ) : null}
          </div>
          <ol data-stagger="" className="flex flex-col gap-3">
            {INSTALL_STEPS.map((s, i) => (
              <li key={i} style={idx(i)} className="flex gap-3 txt-medium text-ui-fg-base">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full hairline border-(--tone-border) bg-(--tone-bg) txt-compact-xsmall-plus txt-numeric text-(--tone-fg)">
                  {i + 1}
                </span>
                {s}
              </li>
            ))}
          </ol>
          {android ? (
            <details className="txt-compact-small text-ui-fg-muted">
              <summary className="cursor-pointer">Verify the download (SHA-256)</summary>
              <code className="mt-2 block break-all font-mono txt-compact-xsmall text-ui-fg-subtle">{android.sha256}</code>
            </details>
          ) : null}
        </div>
        <div className="relative flex justify-center" {...reveal(150)}>
          <div aria-hidden className="tone-glow pointer-events-none absolute -inset-10" />
          <div className="parallax relative w-full max-w-[280px]">
            <PhoneFrame>
              <CheckInMock />
            </PhoneFrame>
          </div>
        </div>
      </div>
      {/* The live region is always in the page, so screen readers announce the message when it appears. */}
      <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-4 bottom-6 z-40 flex justify-center">
        {toast ? (
          <p className="toast-in glass pointer-events-auto max-w-sm rounded-[14px] px-5 py-3 text-center txt-compact-medium text-ui-fg-base shadow-elevation-flyout">
            The Android app is coming soon. Book a demo and we&apos;ll let you know when it&apos;s ready.
          </p>
        ) : null}
      </div>
    </section>
  );
}

function ModuleIcon({ name, className }: { name: keyof typeof ICONS; className?: string }) {
  const Icon = ICONS[name];
  return <Icon aria-hidden className={className} />;
}

/*
 * The home page. `initial` is the content baked in at build time. After load the page asks
 * Firestore for the published content once and switches to it if it is newer (saved in the admin
 * panel since the last deploy). If that request fails, the baked content stays.
 */
export function HomePage({ initial, android }: { initial: Published; android: AndroidDownload | null }) {
  const [published, setPublished] = useState(initial);
  useEffect(() => {
    let cancelled = false;
    fetchPublished({ cache: "no-store" })
      .then((latest) => {
        if (!cancelled && latest && latest.version > initial.version) setPublished(latest);
      })
      .catch(() => {
        /* offline or blocked: keep the baked content */
      });
    return () => {
      cancelled = true;
    };
  }, [initial.version]);
  return <Home content={published.content} android={android} />;
}

function Home({ content: c, android }: { content: SiteContent; android: AndroidDownload | null }) {
  const { business, hero } = c;
  return (
    <>
      <a
        href="#main"
        className="sr-only z-50 rounded-control bg-ui-bg-base px-4 py-2 focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <SiteHeader appUrl={appLink(business)} />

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
            {hero.badge ? (
            <p className="glass inline-flex h-8 items-center rounded-full px-4 txt-compact-small-plus text-white/90" {...enter()}>
              <ShimmerText>{hero.badge}</ShimmerText>
            </p>
            ) : null}
            {/* Below 400px the size follows the screen width so the longest role ("Multi-Branch Owner?") fits on one line. */}
            <h1 className="display-xl max-w-5xl text-balance text-white max-[400px]:text-[9.2vw]" {...enter(60)}>
              <span className="sr-only">{hero.headline}</span>
              <span aria-hidden className="flex flex-col items-center">
                <span>{hero.rolesIntro}</span>
                <span className="rotate-words justify-items-center" style={{ "--n": hero.roles.length } as React.CSSProperties}>
                  {hero.roles.map((r, i) => (
                    <span key={i} style={idx(i)} className="text-gradient pb-1 whitespace-nowrap">
                      {r}
                    </span>
                  ))}
                </span>
              </span>
            </h1>
            <p className="lead max-w-2xl text-pretty text-white/80" {...enter(120)}>
              {hero.lead}
            </p>
            <div className="flex flex-col items-center gap-4" {...enter(180)}>
              <div className="flex flex-wrap justify-center gap-3">
                <a href="#contact" className={buttonVariants({ size: "large" })}>
                  <RollLabel>{hero.primaryCta}</RollLabel>
                </a>
                <a href="#pricing" className={cn(buttonVariants({ variant: "secondary", size: "large" }), "glass text-white hover:bg-white/10")}>
                  <RollLabel>{hero.secondaryCta}</RollLabel>
                </a>
              </div>
              {hero.trust.length ? (
                <p className="flex flex-wrap justify-center gap-x-4 gap-y-1 txt-compact-small text-white/70">
                  {hero.trust.map((t, i) => (
                    <span key={i} className="contents">
                      {i ? <span aria-hidden>·</span> : null}
                      <span>{t}</span>
                    </span>
                  ))}
                </p>
              ) : null}
            </div>

            <dl
              aria-label="At a glance"
              className="glass mt-6 grid w-full max-w-5xl grid-cols-2 overflow-hidden rounded-[20px] text-left lg:grid-cols-4"
              {...enter(240)}
            >
              {hero.facts.map((f, i) => (
                <div
                  key={i}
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
            {...c.overview}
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
              items={c.modules.items.map((f, i) => (
                <span
                  key={i}
                  className="flex h-10 items-center gap-2 rounded-full hairline border-ui-border-base bg-ui-bg-subtle px-4 txt-compact-medium-plus whitespace-nowrap text-ui-fg-subtle"
                >
                  <ModuleIcon name={f.icon} className="size-4 text-ui-fg-icon" />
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
            eyebrow={c.workflow.eyebrow}
            title={c.workflow.title}
            highlight={c.workflow.highlight}
            body={c.workflow.body}
          />
          {/* A numbered timeline: down the page on phones, across it from lg. Steps 1 to 3 sit inside the Job Card. */}
          <div className="tone-blue" {...reveal(100)}>
            <div aria-hidden className="mb-6 hidden grid-cols-6 gap-6 lg:grid">
              <p className="col-span-3 flex items-center gap-3 txt-compact-small-plus text-(--tone-fg)">
                <span className="h-px flex-1 bg-(--tone-border)" />
                {c.workflow.cardLabel}
                <span className="h-px flex-1 bg-(--tone-border)" />
              </p>
            </div>
            <ol data-stagger="" className="grid lg:grid-cols-6 lg:gap-6">
              {c.workflow.steps.map((s, i) => (
                <li
                  key={i}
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
                      i < IN_CARD_STEPS ? "border-(--tone-border) bg-(--tone-bg) text-(--tone-fg)" : "border-ui-border-strong bg-ui-bg-subtle text-ui-fg-base",
                    )}
                  >
                    {i + 1}
                  </span>
                  <div className="flex flex-col gap-1.5 pt-2 lg:pt-0">
                    <h3 className="flex items-center gap-2 h3-core text-ui-fg-base">
                      <ModuleIcon name={s.icon} className="size-4 shrink-0 text-ui-fg-icon" />
                      {s.title}
                    </h3>
                    {i < IN_CARD_STEPS ? <p className="txt-compact-xsmall text-(--tone-fg) lg:hidden">Inside the Job Card</p> : null}
                    <p className="txt-small text-ui-fg-subtle">{s.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Feature rows, each on its own band */}
        <section id="features" aria-label="Features" className="pt-2">
          <FeatureTabs tabs={BANDS.map((band, i) => ({ id: band.id, label: c.features[i]!.tab }))} />
          {BANDS.map((band, i) => {
            const f = c.features[i]!;
            return (
              <FeatureRow
                key={band.id}
                id={band.id}
                tone={band.tone}
                frame={band.frame}
                flip={i % 2 === 1}
                photo={{ name: f.photo, alt: f.photoAlt }}
                eyebrow={f.eyebrow}
                title={f.title}
                highlight={f.highlight}
                body={f.body}
                caption={f.caption}
                points={f.points}
                mock={band.mock}
                chip={f.chipLabel || f.chipValue ? { label: f.chipLabel, value: f.chipValue, side: band.side, delay: band.delay } : undefined}
              />
            );
          })}
        </section>

        {/* All modules: a compact checklist (the feature bands above already explain each one) */}
        <section aria-labelledby="modules-title" className="hairline-t border-ui-border-base py-16 sm:py-20">
          <div className="mx-auto grid max-w-7xl gap-8 px-4 md:px-8 lg:grid-cols-[1fr_2fr] lg:gap-16">
            <div className="flex flex-col gap-4" {...reveal()}>
              <p className="eyebrow text-ui-fg-muted">{c.modules.eyebrow}</p>
              <h2 id="modules-title" className="rise-on-scroll display-lg text-balance text-ui-fg-base">
                <Highlighted title={c.modules.title} highlight={c.modules.highlight} />
              </h2>
              {c.modules.note ? (
                <p className="flex items-center gap-2 txt-compact-small text-ui-fg-subtle">
                  <Tablet aria-hidden className="size-4 shrink-0 text-ui-fg-icon" />
                  {c.modules.note}
                </p>
              ) : null}
            </div>
            <ul className="grid content-start gap-x-8 sm:grid-cols-2 xl:grid-cols-3" {...reveal(100)}>
              {c.modules.items.map((f, i) => (
                <li key={i} className="flex items-center gap-3 hairline-b border-ui-border-base py-3 txt-compact-medium text-ui-fg-base">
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
            eyebrow={c.pricing.eyebrow}
            title={c.pricing.title}
            highlight={c.pricing.highlight}
            body={c.pricing.body}
          />
          <Pricing pricing={c.pricing} />
          <p className="text-center txt-compact-small text-ui-fg-muted">Prices per garage, including {c.pricing.gstRate}% GST.</p>
        </section>

        <DownloadApp android={android} />

        {/* FAQ */}
        <section id="faq" className="mx-auto grid max-w-7xl gap-8 px-4 pb-16 sm:gap-10 sm:pb-28 md:px-8 lg:grid-cols-[1fr_1.6fr] lg:gap-20">
          <SectionIntro eyebrow={c.faq.eyebrow} title={c.faq.title} highlight={c.faq.highlight} body={c.faq.body} />
          <div className="rounded-card hairline border-ui-border-base" {...reveal(100)}>
            {c.faq.items.map((f, i) => (
              <details key={i} className="smooth group hairline-b border-ui-border-base last:border-b-0">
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
              <Highlighted title={c.cta.title} highlight={c.cta.highlight} />
            </h2>
            {c.cta.body ? <p className="lead max-w-xl text-ui-sidebar-fg">{c.cta.body}</p> : null}
            <div className="flex flex-wrap justify-center gap-3">
              <a href="#contact" className={buttonVariants({ size: "large", variant: "secondary" })}>
                <RollLabel>{c.cta.button}</RollLabel>
              </a>
              {isShown(business.whatsapp) ? (
                <a
                  href={whatsappLink(business, c.cta.whatsappMessage)}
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
              {...c.contact}
            />
            <dl className="flex flex-col rounded-card hairline border-ui-border-base" {...reveal(100)}>
              {[
                { icon: Mail, label: "Email", value: business.email, href: isShown(business.email) ? `mailto:${business.email}` : undefined },
                { icon: Phone, label: "Phone", value: business.phone, href: isShown(business.phone) ? `tel:${business.phone.replace(/[\s()-]/g, "")}` : undefined },
                { icon: MessageCircle, label: "WhatsApp", value: business.whatsapp && `+${business.whatsapp}`, href: isShown(business.whatsapp) ? whatsappLink(business, "Hi") : undefined },
                { icon: MapPin, label: "Office", value: business.address },
                { icon: Clock, label: "Hours", value: business.hours },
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
            <p className="txt-small">{business.tagline.replace(/[.!?]?$/, ".")}</p>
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
                <a href="#download" className="inline-flex min-h-11 items-center txt-compact-small underline-offset-4 hover:underline sm:min-h-0">
                  Android App
                </a>
              </li>
              <li>
                <a href={appLink(business)} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center txt-compact-small underline-offset-4 hover:underline sm:min-h-0">
                  Garage Login<span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            </ul>
          </nav>
        </div>
        <div className="border-t border-white/25">
          <div className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-5 txt-compact-xsmall sm:flex-row sm:justify-between md:px-8">
            <p>
              © {new Date().getFullYear()} {business.company || business.name}
            </p>
            {business.gstin ? <p>GSTIN {business.gstin}</p> : null}
          </div>
        </div>
      </footer>
    </>
  );
}
