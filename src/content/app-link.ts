/*
 * The Android app's download link (README → Android app download). The APK is hosted on Google
 * Drive or GitHub Releases, never on this site. Only those two are accepted, so a mistyped or
 * unexpected address can't end up behind the download button.
 */

const DRIVE_ID = /^[\w-]{20,100}$/;
const GITHUB_APK = /^\/[\w.-]+\/[\w.-]+\/releases\/(download\/[^/]+|latest\/download)\/[^/]+\.apk$/i;

/**
 * The address the button opens, or null when the link isn't one we accept.
 *  - Drive: any share link to a file ("…/file/d/ID/view", "…/open?id=ID", "…/uc?id=ID") becomes a
 *    direct download. Folder links are refused. Google may still show its own warning page first.
 *  - GitHub: a link to an .apk attached to a release, used as it is.
 */
export function appDownloadUrl(link: string): string | null {
  let url: URL;
  try {
    url = new URL(link.trim());
  } catch {
    return null;
  }
  if (url.protocol !== "https:" || url.username || url.password || url.port) return null;

  if (url.hostname === "drive.google.com") {
    const id = /^\/file\/(?:u\/\d+\/)?d\/([^/]+)/.exec(url.pathname)?.[1] ?? (/^\/(open|uc)$/.test(url.pathname) ? url.searchParams.get("id") : null);
    if (!id || !DRIVE_ID.test(id)) return null;
    const out = new URL("https://drive.google.com/uc?export=download");
    out.searchParams.set("id", id);
    // Older Drive files need this key from the share link as well.
    const key = url.searchParams.get("resourcekey");
    if (key) out.searchParams.set("resourcekey", key);
    return out.href;
  }

  if (url.hostname === "github.com" && GITHUB_APK.test(url.pathname)) return `https://github.com${url.pathname}`;
  return null;
}

/**
 * Link attributes for a download button, or null when no valid link is set. GitHub sends the file
 * straight away, so the visitor stays on the page. Drive shows its own warning page before an
 * APK, which gets a new tab.
 */
export function appDownloadLink(link: string) {
  const href = appDownloadUrl(link);
  if (!href) return null;
  return href.startsWith("https://github.com/") ? { href } : { href, target: "_blank", rel: "noopener noreferrer" };
}
