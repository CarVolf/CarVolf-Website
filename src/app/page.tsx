import type { Metadata } from "next";
import { HomePage } from "@/components/landing/home-page";
import { BUILT_IN, fetchPublished, type Published } from "@/content/live";
import { loadAndroidDownload } from "@/lib/android-apk";

/*
 * Runs once, at build time (static export). Bakes the content published from the admin panel into
 * the HTML, so search engines and the first paint see it. If it can't be read (offline build, not
 * saved yet, or it fails the schema) the built-in content is used and the build says so.
 * The page still loads newer content after deploy (HomePage).
 */
async function baked(): Promise<Published> {
  try {
    const published = await fetchPublished({ cache: "no-store" });
    if (published) {
      if (published.version) console.log(`[content] baked published content, version ${published.version}`);
      else console.log("[content] nothing published yet: using the built-in content");
      return published;
    }
    console.warn("[content] published content failed the schema check: using the built-in content");
  } catch (err) {
    console.warn(`[content] couldn't read published content (${err instanceof Error ? err.message : err}): using the built-in content`);
  }
  return BUILT_IN;
}

const publishedAtBuild = baked();

export async function generateMetadata(): Promise<Metadata> {
  const { content } = await publishedAtBuild;
  return { title: content.seo.title, description: content.seo.description };
}

export default async function Page() {
  return <HomePage initial={await publishedAtBuild} android={loadAndroidDownload()} />;
}
