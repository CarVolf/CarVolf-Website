"use client";

import type { DocumentSnapshot } from "firebase/firestore/lite";
import { Download, LoaderCircle } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Group } from "@/components/admin/fields";
import { Button } from "@/components/ui/button";
import { loadEnquiries, type Enquiry, type EnquiryPage } from "@/lib/admin";

const dateTime = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" });

const COLUMNS = ["submittedAt", "name", "mobile", "email", "garage", "city", "state", "cityTier", "message", "page"] as const;

/** A CSV cell. Values starting with = + - @ are prefixed with ' so spreadsheets don't run them as formulas. */
function csvCell(v: string) {
  const safe = /^[=+\-@\t\r]/.test(v) ? `'${v}` : v;
  return /[",\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

function downloadCsv(rows: Enquiry[]) {
  const lines = [COLUMNS.join(","), ...rows.map((r) => COLUMNS.map((c) => csvCell(r[c] ?? "")).join(","))];
  const url = URL.createObjectURL(new Blob(["﻿" + lines.join("\r\n")], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `carvolf-enquiries-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Book a Demo enquiries, newest first, 50 at a time. Read-only: the rules don't allow changes. */
export function EnquiriesPanel() {
  const [rows, setRows] = useState<Enquiry[]>([]);
  const [cursor, setCursor] = useState<DocumentSnapshot | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [error, setError] = useState("");

  const show = useCallback((from: DocumentSnapshot | null, page: EnquiryPage) => {
    setRows((r) => (from ? [...r, ...page.rows] : page.rows));
    setCursor(page.cursor);
    setState("ready");
  }, []);
  const fail = useCallback((err: unknown) => {
    setError(err instanceof Error ? err.message : String(err));
    setState("error");
  }, []);
  useEffect(() => {
    loadEnquiries(null).then((page) => show(null, page), fail);
  }, [show, fail]);
  function loadMore() {
    setState("loading");
    loadEnquiries(cursor).then((page) => show(cursor, page), fail);
  }

  return (
    <Group title="Enquiries" description="Book a Demo requests from the website, newest first. They also go to the Google Sheet and by email.">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="txt-compact-small text-ui-fg-subtle">
          {rows.length} loaded{cursor ? ", more available" : ""}
        </p>
        <Button size="small" variant="secondary" disabled={!rows.length} onClick={() => downloadCsv(rows)}>
          <Download aria-hidden />
          Download CSV
        </Button>
      </div>
      {state === "error" ? <p className="txt-small text-ui-fg-error">Couldn&apos;t load enquiries: {error}</p> : null}
      {state === "ready" && rows.length === 0 ? <p className="txt-small text-ui-fg-subtle">No enquiries yet.</p> : null}
      <ul className="flex flex-col gap-3">
        {rows.map((r) => (
          <li key={r.id} className="flex flex-col gap-2 rounded-card hairline border-ui-border-base bg-ui-bg-subtle p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <p className="txt-compact-medium-plus text-ui-fg-base">
                {r.name} · {r.garage}
              </p>
              <p className="txt-compact-xsmall text-ui-fg-muted">{r.submittedAt ? dateTime.format(new Date(r.submittedAt)) : ""}</p>
            </div>
            <p className="flex flex-wrap gap-x-4 gap-y-1 txt-compact-small text-ui-fg-subtle">
              <a href={`tel:${r.mobile}`} className="text-ui-fg-interactive hover:underline">
                {r.mobile}
              </a>
              {r.email ? (
                <a href={`mailto:${r.email}`} className="break-all text-ui-fg-interactive hover:underline">
                  {r.email}
                </a>
              ) : null}
              <span>
                {r.city}, {r.state} ({r.cityTier})
              </span>
            </p>
            {r.message ? <p className="txt-small whitespace-pre-wrap text-ui-fg-base">{r.message}</p> : null}
          </li>
        ))}
      </ul>
      {state === "loading" ? <LoaderCircle aria-label="Loading" className="size-5 animate-spin text-ui-fg-muted" /> : null}
      {cursor && state === "ready" ? (
        <Button
          variant="secondary"
          className="self-start"
          onClick={loadMore}
        >
          Load more
        </Button>
      ) : null}
    </Group>
  );
}
