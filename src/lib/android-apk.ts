import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import { androidApp } from "@/config/android-app";

/** What the download section shows. Worked out from the APK itself at build time. */
export type AndroidDownload = {
  href: string;
  version: string;
  minAndroid: string;
  /** e.g. "24.6 MB" */
  size: string;
  /** Lowercase hex, so careful users can check the file they got. */
  sha256: string;
};

/**
 * Node only (fs): import it from the server page, never from a client component.
 * Runs at build time only (static export). Returns null when no version is configured (the
 * button then shows a "coming soon" toast). Throws when a version is configured but the APK isn't in public/, failing the build.
 */
export function loadAndroidDownload(): AndroidDownload | null {
  if (!androidApp.version) return null;
  const file = path.join(process.cwd(), "public", androidApp.file);
  let bytes: Buffer;
  try {
    bytes = readFileSync(file);
  } catch {
    throw new Error(
      `[android-app] version ${androidApp.version} is set in src/config/android-app.ts but ${path.relative(process.cwd(), file)} is missing. ` +
        "Copy the release APK there, or clear the version to show 'coming soon' instead.",
    );
  }
  const mb = bytes.length / 1_000_000;
  console.log(`[android-app] offering ${androidApp.file} v${androidApp.version}, ${mb.toFixed(1)} MB`);
  return {
    href: `/${androidApp.file}`,
    version: androidApp.version,
    minAndroid: androidApp.minAndroid,
    size: `${mb.toFixed(1)} MB`,
    sha256: createHash("sha256").update(bytes).digest("hex"),
  };
}
