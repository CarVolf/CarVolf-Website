"use client";

import { LoaderCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { Group } from "@/components/admin/fields";
import { Button } from "@/components/ui/button";
import type { SiteContent } from "@/content/schema";
import { loadHistory, type HistoryEntry } from "@/lib/admin";

const dateTime = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" });

/** Every publish is kept in contentHistory. Restoring loads a version into the editor; it goes live only when published. */
export function HistoryPanel({ currentVersion, onRestore }: { currentVersion: number; onRestore: (content: SiteContent, version: number) => void }) {
  const [entries, setEntries] = useState<HistoryEntry[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadHistory()
      .then(setEntries)
      .catch((err: unknown) => setError(err instanceof Error ? err.message : String(err)));
  }, [currentVersion]);

  return (
    <Group title="History" description="The last 25 published versions. Restore loads one into the editor; press Publish to make it live again.">
      {error ? <p className="txt-small text-ui-fg-error">Couldn&apos;t load the history: {error}</p> : null}
      {!entries && !error ? <LoaderCircle aria-label="Loading" className="size-5 animate-spin text-ui-fg-muted" /> : null}
      {entries && entries.length === 0 ? <p className="txt-small text-ui-fg-subtle">Nothing published yet.</p> : null}
      {entries && entries.length > 0 ? (
        <ul className="flex flex-col">
          {entries.map((e) => (
            <li key={e.id} className="flex flex-wrap items-center justify-between gap-3 hairline-b border-ui-border-base py-3 last:border-b-0">
              <div className="flex flex-col">
                <p className="txt-compact-medium-plus text-ui-fg-base">
                  Version {e.version}
                  {e.version === currentVersion ? <span className="txt-compact-small text-ui-fg-interactive"> · live</span> : null}
                </p>
                <p className="txt-compact-xsmall text-ui-fg-muted">
                  {e.updatedAt ? dateTime.format(e.updatedAt) : ""} · {e.updatedBy}
                </p>
              </div>
              <Button size="small" variant="secondary" disabled={e.version === currentVersion} onClick={() => onRestore(e.content, e.version)}>
                Restore
              </Button>
            </li>
          ))}
        </ul>
      ) : null}
    </Group>
  );
}
