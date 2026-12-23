"use client";

import type { User } from "firebase/auth";
import { ExternalLink, LoaderCircle } from "lucide-react";
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { EnquiriesPanel } from "@/components/admin/enquiries";
import { FormContext, setIn, type Path } from "@/components/admin/fields";
import { HistoryPanel } from "@/components/admin/history";
import {
  AndroidSection,
  BusinessSection,
  ContactSection,
  CtaSection,
  FaqSection,
  FeaturesSection,
  HeroSection,
  ModulesSection,
  OverviewSection,
  PricingSection,
  SeoSection,
  WorkflowSection,
} from "@/components/admin/sections";
import { Button } from "@/components/ui/button";
import { contentSchema, type SiteContent } from "@/content/schema";
import { loadLive, publish, type Saved } from "@/lib/admin";
import { cn } from "@/lib/utils";

const SECTIONS = [
  { id: "hero", label: "Hero", group: "content", render: () => <HeroSection /> },
  { id: "overview", label: "Overview", group: "content", render: () => <OverviewSection /> },
  { id: "workflow", label: "How It Works", group: "content", render: () => <WorkflowSection /> },
  { id: "features", label: "Features", group: "content", render: () => <FeaturesSection /> },
  { id: "modules", label: "Modules", group: "content", render: () => <ModulesSection /> },
  { id: "pricing", label: "Pricing", group: "content", render: () => <PricingSection /> },
  { id: "android", label: "Android App", group: "content", render: () => <AndroidSection /> },
  { id: "faq", label: "FAQ", group: "content", render: () => <FaqSection /> },
  { id: "cta", label: "Call to Action", group: "content", render: () => <CtaSection /> },
  { id: "contact", label: "Contact", group: "content", render: () => <ContactSection /> },
  { id: "business", label: "Business Details", group: "content", render: () => <BusinessSection /> },
  { id: "seo", label: "Search Listing", group: "content", render: () => <SeoSection /> },
  { id: "enquiries", label: "Enquiries", group: "data" },
  { id: "history", label: "History", group: "data" },
] as const;
type SectionId = (typeof SECTIONS)[number]["id"];

/** Which editor tab a validation error belongs to: the first part of its path. */
const tabOf = (path: string): SectionId => {
  const top = path.split(".")[0] ?? "";
  return (SECTIONS.find((s) => s.id === top)?.id ?? "hero") as SectionId;
};

const dateTime = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" });

type Status =
  | { kind: "idle" }
  | { kind: "saving" }
  | { kind: "saved"; version: number }
  | { kind: "error"; message: string };

export function Editor({ user }: { user: User }) {
  const [saved, setSaved] = useState<Saved | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [draft, setDraft] = useState<SiteContent | null>(null);
  const [tab, setTab] = useState<SectionId>("hero");
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [showErrors, setShowErrors] = useState(false);

  const show = useCallback((live: Saved) => {
    setLoadError(null);
    setSaved(live);
    setDraft(live.content);
    setShowErrors(false);
  }, []);
  const fail = useCallback((err: unknown) => setLoadError(err instanceof Error ? err.message : String(err)), []);
  useEffect(() => {
    loadLive().then(show, fail);
  }, [show, fail]);

  const dirty = useMemo(() => saved !== null && draft !== null && JSON.stringify(draft) !== JSON.stringify(saved.content), [saved, draft]);

  // Warn before leaving with unsaved edits.
  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  // Live validation once a save has been tried, so errors clear as they are fixed.
  const issues = useMemo(() => {
    if (!draft || !showErrors) return [];
    const result = contentSchema.safeParse(draft);
    return result.success ? [] : result.error.issues.map((i) => ({ path: i.path.join("."), message: i.message }));
  }, [draft, showErrors]);
  const errors = useMemo(() => new Map(issues.map((i) => [i.path, i.message])), [issues]);
  const errorTabs = useMemo(() => new Set(issues.map((i) => tabOf(i.path))), [issues]);

  const form = useMemo(
    () => ({
      value: draft,
      set: (path: Path, value: unknown) => {
        setDraft((d) => (d ? setIn(d, path, value) : d));
        setStatus((s) => (s.kind === "saved" ? { kind: "idle" } : s));
      },
      errors,
    }),
    [draft, errors],
  );

  async function save() {
    if (!draft || !saved) return;
    setShowErrors(true);
    setStatus({ kind: "saving" });
    const result = await publish(draft, saved.version, user);
    if (result.ok) {
      const parsed = contentSchema.parse(draft);
      setSaved({ content: parsed, version: result.version, updatedAt: new Date(), updatedBy: user.email ?? "" });
      setDraft(parsed);
      setShowErrors(false);
      setStatus({ kind: "saved", version: result.version });
      return;
    }
    if (result.reason === "invalid") {
      const first = result.issues[0];
      if (first) setTab(tabOf(first.path));
      setStatus({ kind: "error", message: `Fix the ${result.issues.length === 1 ? "highlighted field" : `${result.issues.length} highlighted fields`} first. Nothing was published.` });
    } else if (result.reason === "conflict") {
      setStatus({
        kind: "error",
        message: `${result.latest.updatedBy || "Someone"} published version ${result.latest.version} while you were editing, so nothing was saved. Copy anything you need, then reload to start from their version.`,
      });
    } else {
      setStatus({ kind: "error", message: result.message });
    }
  }

  if (loadError) {
    return (
      <Centered>
        <p className="txt-medium text-ui-fg-error">Couldn&apos;t load the content: {loadError}</p>
        <Button
          variant="secondary"
          onClick={() => {
            setLoadError(null);
            loadLive().then(show, fail);
          }}
        >
          Try again
        </Button>
      </Centered>
    );
  }
  if (!draft || !saved) {
    return (
      <Centered>
        <LoaderCircle aria-hidden className="size-6 animate-spin text-ui-fg-muted" />
        <p className="txt-small text-ui-fg-subtle">Loading content</p>
      </Centered>
    );
  }

  const section = SECTIONS.find((s) => s.id === tab)!;
  const editing = section.group === "content";

  return (
    <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-6 px-4 pb-24 md:grid-cols-[13rem_minmax(0,1fr)] md:px-8">
      <nav aria-label="Sections" className="md:sticky md:top-24 md:self-start">
        <ul className="snap-row -mx-4 flex gap-1 overflow-x-auto px-4 md:mx-0 md:flex-col md:overflow-visible md:px-0">
          {SECTIONS.map((s, i) => (
            <li key={s.id} className={cn(s.group === "data" && SECTIONS[i - 1]?.group === "content" && "md:mt-4 md:hairline-t md:border-ui-border-base md:pt-4")}>
              <button
                type="button"
                aria-current={tab === s.id ? "page" : undefined}
                onClick={() => setTab(s.id)}
                className={cn(
                  "flex h-9 w-full items-center justify-between gap-2 rounded-control px-3 text-left txt-compact-small-plus whitespace-nowrap",
                  tab === s.id ? "bg-ui-bg-base text-ui-fg-base hairline border-ui-border-base" : "text-ui-fg-subtle hover:bg-ui-bg-base-hover hover:text-ui-fg-base",
                )}
              >
                {s.label}
                {errorTabs.has(s.id) ? <span aria-label="has errors" className="size-2 rounded-full bg-ui-fg-error" /> : null}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <div className="flex min-w-0 flex-col gap-5">
        <div className="sticky top-[72px] z-10 flex flex-col gap-3 rounded-card hairline border-ui-border-base bg-ui-bg-base/95 p-4 backdrop-blur sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 flex-col gap-0.5" role="status" aria-live="polite">
            <p className="txt-compact-small-plus text-ui-fg-base">
              {status.kind === "saving"
                ? "Publishing"
                : status.kind === "saved"
                  ? `Published: version ${status.version} is live`
                  : dirty
                    ? "Unsaved changes"
                    : saved.version
                      ? `Live: version ${saved.version}`
                      : "Showing the built-in content (nothing published yet)"}
            </p>
            {status.kind === "error" ? (
              <p className="txt-compact-xsmall text-ui-fg-error">{status.message}</p>
            ) : saved.version ? (
              <p className="txt-compact-xsmall text-ui-fg-muted">
                Last published {saved.updatedAt ? dateTime.format(saved.updatedAt) : ""} by {saved.updatedBy}
              </p>
            ) : null}
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <a href="/" target="_blank" rel="noopener noreferrer" className="inline-flex h-10 items-center gap-1.5 rounded-control px-3 txt-compact-small-plus text-ui-fg-subtle hover:bg-ui-bg-base-hover hover:text-ui-fg-base">
              View site
              <ExternalLink aria-hidden className="size-3.5" />
            </a>
            <Button
              variant="secondary"
              disabled={!dirty || status.kind === "saving"}
              onClick={() => {
                if (window.confirm("Discard your unsaved changes?")) {
                  setDraft(saved.content);
                  setShowErrors(false);
                  setStatus({ kind: "idle" });
                }
              }}
            >
              Discard
            </Button>
            <Button disabled={!dirty || status.kind === "saving"} onClick={() => void save()}>
              {status.kind === "saving" ? <LoaderCircle aria-hidden className="animate-spin" /> : null}
              Publish
            </Button>
          </div>
        </div>

        {editing ? (
          <FormContext.Provider value={form}>{section.render()}</FormContext.Provider>
        ) : tab === "history" ? (
          <HistoryPanel
            currentVersion={saved.version}
            onRestore={(content, version) => {
              setDraft(content);
              setShowErrors(true);
              setStatus({ kind: "idle" });
              setTab("hero");
              window.alert(`Version ${version} is loaded into the editor. Check it, then press Publish to make it live.`);
            }}
          />
        ) : (
          <EnquiriesPanel />
        )}
      </div>
    </div>
  );
}

export function Centered({ children }: { children: ReactNode }) {
  return <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 px-4 text-center">{children}</div>;
}
